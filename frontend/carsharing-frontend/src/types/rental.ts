import type { Car } from './car';

export interface Rental {
  id: number;
  user_id: number;
  car_id: number;
  status: string;
  created_at: string;
  start_time?: string | null;
  end_time?: string | null;
  total_price?: number | null;
}

export interface RentalDetailed extends Rental {
  car: Car;
}
