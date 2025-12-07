import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Container, Flex, HStack, Link, Button, Text } from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box minH="100vh" bg="gray.50">
      <Box borderBottom="1px" borderColor="gray.200" bg="white">
        <Container maxW="container.lg" py={3}>
          <Flex justify="space-between" align="center">
            <Link
              as={RouterLink}
              to="/"
              fontWeight="bold"
              fontSize="xl"
              color="teal.600"
              _hover={{ textDecoration: 'none', color: 'teal.700' }}
            >
              Каршеринг
            </Link>
            <HStack spacing={4}>
              {user && (
                <>
                  <Link as={RouterLink} to="/" fontSize="sm">
                    Каталог
                  </Link>
                  <Link as={RouterLink} to="/active" fontSize="sm">
                    Активная аренда
                  </Link>
                  <Link as={RouterLink} to="/profile" fontSize="sm">
                    Профиль
                  </Link>
                </>
              )}
              {!user && (
                <>
                  <Link as={RouterLink} to="/login" fontSize="sm">
                    Вход
                  </Link>
                  <Link as={RouterLink} to="/register" fontSize="sm">
                    Регистрация
                  </Link>
                </>
              )}
              {user && (
                <Button size="sm" variant="outline" colorScheme="teal" onClick={handleLogout}>
                  Выйти
                </Button>
              )}
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Container maxW="container.lg" py={6}>
        {children}
      </Container>
      <Box as="footer" py={4}>
        <Container maxW="container.lg">
          <Text fontSize="xs" color="gray.400">
            Учебный проект каршеринга
          </Text>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
