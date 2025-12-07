import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Text,
  Button,
  Alert,
  AlertIcon,
  Card,
  CardBody,
  Spinner
} from '@chakra-ui/react';
import { startRental, getMyActiveRental } from '../api/rentalApi';
import type { RentalDetailed } from '../types/rental';

interface LocationState {
  rentalId?: number;
}

const RentalPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;
  const [rental, setRental] = useState<RentalDetailed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadActiveRental = async () => {
    try {
      setLoading(true);
      const r = await getMyActiveRental();
      setRental(r);
    } catch {
      setError('Ошибка загрузки аренды');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadActiveRental();
  }, []);

  const handleStart = async () => {
    try {
      setError(null);
      const id = state?.rentalId ?? rental?.id;
      if (!id) {
        setError('Не найдена аренда для старта');
        return;
      }
      await startRental(id);
      navigate('/active');
    } catch {
      setError('Не удалось начать аренду');
    }
  };

  if (loading) {
    return (
      <Box textAlign="center" mt={10}>
        <Spinner />
      </Box>
    );
  }

  if (!rental) {
    return <Text>Нет активного бронирования. Вернитесь в каталог.</Text>;
  }

  return (
    <Card>
      <CardBody>
        <Heading size="md" mb={4}>
          Оформление аренды
        </Heading>
        <Text>
          Машина: {rental.car.brand} {rental.car.model} ({rental.car.license_plate})
        </Text>
        <Text>Класс: {rental.car.car_class.name}</Text>
        <Text mt={2}>Текущий статус: {rental.status}</Text>
        {error && (
          <Alert status="error" mt={4}>
            <AlertIcon />
            {error}
          </Alert>
        )}
        {rental.status === 'booked' && (
          <Button mt={4} colorScheme="teal" onClick={handleStart}>
            Начать аренду
          </Button>
        )}
      </CardBody>
    </Card>
  );
};

export default RentalPage;
