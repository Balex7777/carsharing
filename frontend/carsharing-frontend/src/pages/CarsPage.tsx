import React, { useEffect, useState } from 'react';
import {
  Box,
  Heading,
  SimpleGrid,
  Select,
  HStack,
  NumberInput,
  NumberInputField,
  Button,
  Alert,
  AlertIcon,
  Spinner,
  Card,
  CardBody,
  Text
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { getCars, getCarClasses, createRental } from '../api/rentalApi';
import type { Car, CarClass } from '../types/car';
import CarCard from '../components/CarCard';

const CarsPage: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [classes, setClasses] = useState<CarClass[]>([]);
  const [selectedClass, setSelectedClass] = useState<number | 'all'>('all');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      const [cls, crs] = await Promise.all([getCarClasses(), getCars()]);
      setClasses(cls);
      setCars(crs);
    } catch {
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleFilterApply = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: { car_class_id?: number; min_price?: number; max_price?: number } = {};
      if (selectedClass !== 'all') params.car_class_id = selectedClass;
      if (minPrice) params.min_price = Number(minPrice);
      if (maxPrice) params.max_price = Number(maxPrice);

      const crs = await getCars(params);
      setCars(crs);
    } catch {
      setError('Ошибка применения фильтра');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCar = async (car: Car) => {
    try {
      const rental = await createRental(car.id);
      navigate('/rental', { state: { rentalId: rental.id } });
    } catch {
      setError('Не удалось создать бронирование');
    }
  };

  if (loading && cars.length === 0 && classes.length === 0) {
    return (
      <Box textAlign="center" mt={10}>
        <Spinner />
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="lg" mb={4}>
        Доступные автомобили
      </Heading>

      <Card mb={4}>
        <CardBody>
          <HStack spacing={4} align="flex-end" flexWrap="wrap">
            <Box minW="180px">
              <Text fontSize="sm" mb={1}>
                Класс
              </Text>
              <Select
                value={selectedClass === 'all' ? 'all' : String(selectedClass)}
                onChange={(e) =>
                  setSelectedClass(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
              >
                <option value="all">Все классы</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Box>
            <Box minW="120px">
              <Text fontSize="sm" mb={1}>
                Цена от
              </Text>
              <NumberInput value={minPrice} onChange={setMinPrice} min={0}>
                <NumberInputField />
              </NumberInput>
            </Box>
            <Box minW="120px">
              <Text fontSize="sm" mb={1}>
                Цена до
              </Text>
              <NumberInput value={maxPrice} onChange={setMaxPrice} min={0}>
                <NumberInputField />
              </NumberInput>
            </Box>
            <Button colorScheme="teal" onClick={handleFilterApply}>
              Применить
            </Button>
          </HStack>
        </CardBody>
      </Card>

      {error && (
        <Alert status="error" mb={4}>
          <AlertIcon />
          {error}
        </Alert>
      )}

      {loading && <Spinner mb={4} />}

      {cars.length === 0 && !loading && <Text>Нет доступных машин по выбранным фильтрам.</Text>}

      <SimpleGrid columns={{ base: 1, md: 1 }} spacing={3}>
        {cars.map((car) => (
          <CarCard key={car.id} car={car} onSelect={handleSelectCar} />
        ))}
      </SimpleGrid>
    </Box>
  );
};

export default CarsPage;
