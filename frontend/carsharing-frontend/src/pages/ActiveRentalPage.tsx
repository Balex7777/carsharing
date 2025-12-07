import React, { useEffect, useState } from 'react';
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
import { getMyActiveRental, stopRental } from '../api/rentalApi';
import type { RentalDetailed } from '../types/rental';

const ActiveRentalPage: React.FC = () => {
  const [rental, setRental] = useState<RentalDetailed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const load = async () => {
    try {
      setLoading(true);
      const r = await getMyActiveRental();
      setRental(r);
    } catch {
      setError('Ошибка загрузки активной аренды');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStop = async () => {
    if (!rental) return;
    try {
      setError(null);
      const updated = await stopRental(rental.id);
      setRental({ ...rental, ...updated });
    } catch {
      setError('Не удалось завершить аренду');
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
    return <Text>У вас нет активной аренды.</Text>;
  }

  const started = rental.start_time ? new Date(rental.start_time) : null;
  const ended = rental.end_time ? new Date(rental.end_time) : null;

  return (
    <Card>
      <CardBody>
        <Heading size="md" mb={4}>
          Активная аренда
        </Heading>
        <Text>
          Машина: {rental.car.brand} {rental.car.model} ({rental.car.license_plate})
        </Text>
        <Text>Статус: {rental.status}</Text>
        {started && <Text>Начало: {started.toLocaleString()}</Text>}
        {ended && <Text>Окончание: {ended.toLocaleString()}</Text>}
        {rental.total_price != null && <Text>Стоимость: {rental.total_price} ₽</Text>}
        {error && (
          <Alert status="error" mt={4}>
            <AlertIcon />
            {error}
          </Alert>
        )}
        {rental.status === 'in_progress' && (
          <Button mt={4} colorScheme="teal" onClick={handleStop}>
            Завершить аренду
          </Button>
        )}
      </CardBody>
    </Card>
  );
};

export default ActiveRentalPage;
