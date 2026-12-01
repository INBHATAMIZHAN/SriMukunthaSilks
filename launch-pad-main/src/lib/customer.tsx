import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CustomerContext,
  type DeliveryAddress,
  type CustomerProfile,
  type CustomerRegistration,
  type CustomerResponse,
} from "@/lib/customer-context";

async function responsePayload(response: Response): Promise<CustomerResponse> {
  return (await response.json().catch(() => ({}))) as CustomerResponse;
}

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshCustomer = useCallback(async () => {
    const response = await fetch("/api/customer/session", { credentials: "same-origin" });
    const payload = await responsePayload(response);
    if (response.status === 401) {
      setCustomer(null);
      setError("");
      return null;
    }
    if (!response.ok || !payload.customer) {
      throw new Error(payload.error ?? "Could not check your account.");
    }
    setCustomer(payload.customer);
    setError("");
    return payload.customer;
  }, []);

  useEffect(() => {
    let active = true;
    void refreshCustomer()
      .catch((cause: unknown) => {
        if (active)
          setError(cause instanceof Error ? cause.message : "Could not check your account.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshCustomer]);

  const login = useCallback(async (phone: string, password: string) => {
    const response = await fetch("/api/customer/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });
    const payload = await responsePayload(response);
    if (!response.ok || !payload.customer) {
      throw new Error(payload.error ?? "Could not sign in.");
    }
    setCustomer(payload.customer);
    setError("");
  }, []);

  const register = useCallback(async (details: CustomerRegistration) => {
    const response = await fetch("/api/customer/register", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
    });
    const payload = await responsePayload(response);
    if (!response.ok || !payload.customer) {
      throw new Error(payload.error ?? "Could not create your account.");
    }
    setCustomer(payload.customer);
    setError("");
  }, []);

  const updateAddress = useCallback(async (address: DeliveryAddress) => {
    const response = await fetch("/api/customer/profile", {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(address),
    });
    const payload = await responsePayload(response);
    if (!response.ok || !payload.customer) {
      throw new Error(payload.error ?? "Could not update your delivery address.");
    }
    setCustomer(payload.customer);
  }, []);

  const logout = useCallback(async () => {
    const response = await fetch("/api/customer/session", {
      method: "DELETE",
      credentials: "same-origin",
    });
    const payload = await responsePayload(response);
    if (!response.ok) throw new Error(payload.error ?? "Could not sign out.");
    setCustomer(null);
    setError("");
  }, []);

  const value = useMemo(
    () => ({ customer, loading, error, refreshCustomer, login, register, updateAddress, logout }),
    [customer, loading, error, refreshCustomer, login, register, updateAddress, logout],
  );
  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}
