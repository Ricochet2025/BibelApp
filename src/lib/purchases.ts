import { useEffect, useState } from "react";
import { Platform } from "react-native";
import Purchases, { type PurchasesOffering, type PurchasesPackage } from "react-native-purchases";

const REVENUECAT_API_KEY_IOS = "appl_dzqurmqLMLfBhNRNrdPnvtGEoRX";

let configured = false;

export function configurePurchases() {
  if (configured || Platform.OS !== "ios") return;
  Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS });
  configured = true;
}

export function useCurrentOffering() {
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [loading, setLoading] = useState(Platform.OS === "ios");

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    let cancelled = false;
    Purchases.getOfferings()
      .then((offerings) => {
        if (!cancelled) setOffering(offerings.current);
      })
      .catch(() => {
        if (!cancelled) setOffering(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { offering, loading };
}

export function findPackage(offering: PurchasesOffering | null, identifier: "$rc_monthly" | "$rc_annual"): PurchasesPackage | undefined {
  return offering?.availablePackages.find((pkg) => pkg.identifier === identifier);
}
