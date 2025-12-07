import React, { useEffect, useState } from 'react';
import {
  Box,
  Heading,
  Text,
  Card,
  CardBody,
  Alert,
  AlertIcon,
  Stack,
  Divider
} from '@chakra-ui/react';
import { useAuth } from '../hooks/useAuth';
import { getMyRentals } from '../api/rentalApi';
import type { RentalDetailed } from '../types/rental';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [rentals, setRentals] = useState<RentalDetailed[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const r = await getMyRentals();
      setRentals(r);
    } catch {
      setError('Ошибка загрузки истории');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (!user) return null;

  return (
    <Box>
      <Card mb={4}>
        <CardBody>
          <Heading size="md" mb={2}>
            Профиль
          </Heading>
          <Text>ФИО: {user.full_name}</Text>
          <Text>Почта: {user.email}</Text>
          <Text>Роль: {user.is_admin ? 'Администратор' : 'Клиент'}</Text>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <Heading size="sm" mb={3}>
            История поездок
          </Heading>
          {error && (
            <Alert status="error" mb={3}>
              <AlertIcon />
              {error}
            </Alert>
          )}
          {rentals.length === 0 && <Text>Поездок пока нет.</Text>}
          <Stack spacing={3}>
            {rentals.map((r) => {
              const started = r.start_time ? new Date(r.start_time) : null;
              const ended = r.end_time ? new Date(r.end_time) : null;
              return (
                <Box key={r.id}>
                  <Text fontWeight="semibold">
                    {r.car.brand} {r.car.model} ({r.car.license_plate})
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Статус: {r.status}
                  </Text>
                  {started && (
                    <Text fontSize="sm">Начало: {started.toLocaleString()}</Text>
                  )}
                  {ended && <Text fontSize="sm">Окончание: {ended.toLocaleString()}</Text>}
                  {r.total_price != null && (
                    <Text fontSize="sm">Стоимость: {r.total_price} ₽</Text>
                  )}
                  <Divider mt={2} />
                </Box>
              );
            })}
          </Stack>
        </CardBody>
      </Card>
    </Box>
  );
};

export default ProfilePage;
