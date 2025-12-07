import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  VStack,
  Alert,
  AlertIcon,
  Link
} from '@chakra-ui/react';
import { registerUser, loginUser, getMe } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== passwordConfirm) {
      setError('Пароли не совпадают');
      return;
    }

    try {
      await registerUser({
        email,
        full_name: fullName,
        password,
        password_confirm: passwordConfirm
      });

      await loginUser(email, password);
      const me = await getMe();
      setUser(me);
      navigate('/');
    } catch {
      setError('Ошибка регистрации. Возможно, почта уже занята.');
    }
  };

  return (
    <Box maxW="sm" mx="auto">
      <Heading size="lg" mb={6}>
        Регистрация
      </Heading>
      <Box as="form" onSubmit={handleSubmit} bg="white" p={6} rounded="md" boxShadow="sm">
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Почта</FormLabel>
            <Input
              type="email"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormControl>
          <FormControl>
            <FormLabel>ФИО</FormLabel>
            <Input
              type="text"
              value={fullName}
              required
              onChange={(e) => setFullName(e.target.value)}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Пароль</FormLabel>
            <Input
              type="password"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormControl>
          <FormControl>
            <FormLabel>Повтор пароля</FormLabel>
            <Input
              type="password"
              value={passwordConfirm}
              required
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </FormControl>
          {error && (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              {error}
            </Alert>
          )}
          <Button type="submit" colorScheme="teal" width="full">
            Зарегистрироваться
          </Button>
        </VStack>
      </Box>
      <Box mt={4} fontSize="sm" textAlign="center">
        Уже есть аккаунт?{' '}
        <Link as={RouterLink} to="/login" color="teal.500">
          Войти
        </Link>
      </Box>
    </Box>
  );
};

export default RegisterPage;
