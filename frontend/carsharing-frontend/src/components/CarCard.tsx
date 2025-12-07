import React from 'react';
import { Card, CardBody, Flex, Box, Heading, Text, Button, Badge } from '@chakra-ui/react';
import type { Car } from '../types/car';

interface Props {
  car: Car;
  onSelect?: (car: Car) => void;
}

const CarCard: React.FC<Props> = ({ car, onSelect }) => {
  const price = car.car_class.price_per_minute.toString();

  const statusColor =
    car.status === 'available' ? 'green' : car.status === 'in_use' ? 'orange' : 'gray';

  return (
    <Card mb={3} variant="outline">
      <CardBody>
        <Flex justify="space-between" align="flex-start" gap={4}>
          <Box>
            <Heading size="sm">
              {car.brand} {car.model}
            </Heading>
            <Text fontSize="sm" color="gray.500">
              {car.license_plate}
            </Text>
            <Text fontSize="sm" mt={2}>
              Класс: <b>{car.car_class.name}</b> — {price} ₽/мин
            </Text>
          </Box>
          <Box textAlign="right">
            <Badge colorScheme={statusColor} mb={2}>
              {car.status}
            </Badge>
            {onSelect && (
              <Button
                size="sm"
                colorScheme="teal"
                onClick={() => onSelect(car)}
                isDisabled={car.status !== 'available'}
              >
                Выбрать
              </Button>
            )}
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );
};

export default CarCard;
