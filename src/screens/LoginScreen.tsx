// mobile/src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useColors } from '../hooks/useColors';
import { WebAuthLayout } from '../components/WebAuthLayout';
import { showAlert } from '../components/CustomAlert';

export const LoginScreen = ({ navigation }: any) => {
  const colors = useColors();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');

  const validate = () => {
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
      valid = false;
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter no mínimo 6 caracteres';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (loading) return;
    if (!validate()) return;

    setLoading(true);
    setErrors({ email: '', password: '' });
    setFormError('');
    try {
      await login(email.trim(), password);
    } catch (error: any) {
      const status = error.response?.status;
      const serverMessage = error.response?.data?.message;

      if (status === 401) {
        setErrors({ email: '', password: '' });
        setFormError('E-mail ou senha incorretos. Verifique os dados e tente novamente.');
        showAlert('Não foi possível entrar', 'E-mail ou senha incorretos. Verifique os dados e tente novamente.');
      } else if (status === 400) {
        setErrors({ email: '', password: '' });
        setFormError(serverMessage || 'Dados de login inválidos. Verifique os campos.');
      } else if (status === 429) {
        setErrors({ email: '', password: '' });
        setFormError('Muitas tentativas. Aguarde alguns minutos e tente novamente.');
        showAlert('Muitas tentativas', 'Aguarde alguns minutos antes de tentar entrar novamente.');
      } else if (status === 503 || status === 502 || status === 504) {
        setErrors({ email: '', password: '' });
        setFormError('O serviço está temporariamente indisponível. Tente novamente em instantes.');
        showAlert('Serviço indisponível', 'Tente entrar novamente em instantes.');
      } else if (!error.response) {
        setErrors({ email: '', password: '' });
        setFormError('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.');
        showAlert('Falha de conexão', 'Verifique sua internet e tente entrar novamente.');
      } else {
        setErrors({ email: '', password: '' });
        setFormError('Não foi possível entrar agora. Tente novamente.');
        showAlert('Erro ao entrar', 'Não foi possível entrar agora. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formContent = (
    <>
      <Input
        label="E-mail"
        placeholder="seu@email.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={Platform.OS === 'web' ? handleLogin : undefined}
        testID="login-email"
      />
      <Input
        label="Senha"
        placeholder="Sua senha"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
        onSubmitEditing={Platform.OS === 'web' ? handleLogin : undefined}
        testID="login-password"
      />
      {formError ? (
        <View
          accessibilityRole="alert"
          testID="login-error"
          style={[styles.formError, { backgroundColor: colors.error + '12', borderColor: colors.error }]}
        >
          <Text style={[styles.formErrorText, { color: colors.error }]}>{formError}</Text>
        </View>
      ) : null}
      <Button
        title="Entrar"
        onPress={handleLogin}
        loading={loading}
        style={styles.loginButton}
        testID="login-submit"
      />
      <TouchableOpacity
        onPress={() => navigation.navigate('Signup')}
        style={styles.signupLink}
        testID="login-go-signup"
      >
        <Text style={[styles.signupText, { color: colors.textSecondary }]}>
          Ainda não tem uma conta?{' '}
          <Text style={[styles.signupTextBold, { color: colors.primary }]}>Criar conta</Text>
        </Text>
      </TouchableOpacity>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <WebAuthLayout
        navigation={navigation}
        eyebrow="ACESSO À SUA CONTA"
        title="Bom ter você de volta."
        description="Entre para acessar seus roteiros e continuar planejando sua próxima viagem."
      >
        {formContent}
      </WebAuthLayout>
    );
  }

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>✈️</Text>
            <Text style={[styles.title, { color: colors.text }]}>Guia do Aventureiro</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Entre na sua conta
            </Text>
          </View>
          <View style={styles.form}>{formContent}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: { flex: 1 },
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  form: {
    width: '100%',
  },
  formError: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 4,
  },
  formErrorText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  loginButton: { width: '100%', marginTop: 8 },
  signupLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
  },
  signupTextBold: {
    fontWeight: '700',
  },
});
