import { rentalApi } from './httpClient';
import type { Car, CarClass } from '../types/car';
import type { Rental, RentalDetailed } from '../types/rental';

export const getCarClasses = async (): Promise<CarClass[]> => {
  const response = await rentalApi.get<CarClass[]>('/car-classes');
  return response.data;
};

export const getCars = async (params?: {
  car_class_id?: number;
  min_price?: number;
  max_price?: number;
}): Promise<Car[]> => {
  const response = await rentalApi.get<Car[]>('/cars', { params });
  return response.data;
};

export const createRental = async (car_id: number): Promise<Rental> => {
  const response = await rentalApi.post<Rental>('/rentals/book', { car_id });
  return response.data;
};

export const startRental = async (rental_id: number): Promise<Rental> => {
  const response = await rentalApi.post<Rental>(`/rentals/${rental_id}/start`);
  return response.data;
};

export const stopRental = async (rental_id: number): Promise<Rental> => {
  const response = await rentalApi.post<Rental>(`/rentals/${rental_id}/stop`);
  return response.data;
};

export const getMyRentals = async (status?: string): Promise<RentalDetailed[]> => {
  const response = await rentalApi.get<RentalDetailed[]>('/rentals/my', {
    params: status ? { status_filter: status } : undefined
  });
  return response.data;
};

export const getMyActiveRental = async (): Promise<RentalDetailed | null> => {
  const response = await rentalApi.get<RentalDetailed | null>('/rentals/active');
  return response.data;
};
