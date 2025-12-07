import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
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
import { loginUser, getMe } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('user@example.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await loginUser(email, password);
      const me = await getMe();
      setUser(me);
      navigate('/');
    } catch {
      setError('Неверная почта или пароль');
    }
  };

  return (
    <Box maxW="sm" mx="auto">
      <Heading size="lg" mb={6}>
        Вход
      </Heading>
      <Box as="form" onSubmit={handleSubmit} bg="white" p={6} rounded="md" boxShadow="sm">
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Почта</FormLabel>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormControl>
          <FormControl>
            <FormLabel>Пароль</FormLabel>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </FormControl>
          {error && (
            <Alert status="error" borderRadius="md">
              <AlertIcon />
              {error}
            </Alert>
          )}
          <Button type="submit" colorScheme="teal" width="full">
            Войти
          </Button>
        </VStack>
      </Box>
      <Box mt={4} fontSize="sm" textAlign="center">
        Нет аккаунта?{' '}
        <Link as={RouterLink} to="/register" color="teal.500">
          Регистрация
        </Link>
      </Box>
    </Box>
  );
};

export default LoginPage;
