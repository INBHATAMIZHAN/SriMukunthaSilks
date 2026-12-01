import { createContext, useContext } from "react";

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

export type DeliveryAddress = Pick<CustomerProfile, "address" | "city" | "state" | "pin">;

export type CustomerRegistration = Omit<CustomerProfile, "id"> & { password: string };

export type CustomerResponse = { customer?: CustomerProfile; error?: string };

export type CustomerContextValue = {
  customer: CustomerProfile | null;
  loading: boolean;
  error: string;
  refreshCustomer: () => Promise<CustomerProfile | null>;
  login: (phone: string, password: string) => Promise<void>;
  register: (details: CustomerRegistration) => Promise<void>;
  updateAddress: (address: DeliveryAddress) => Promise<void>;
  logout: () => Promise<void>;
};

export const CustomerContext = createContext<CustomerContextValue | null>(null);

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomer must be used inside CustomerProvider");
  return context;
}
