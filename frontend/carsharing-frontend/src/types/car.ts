export interface CarClass {
  id: number;
  name: string;
  price_per_minute: number;
  description?: string | null;
}

export interface Car {
  id: number;
  brand: string;
  model: string;
  license_plate: string;
  is_active: boolean;
  status: string;
  car_class: CarClass;
}
