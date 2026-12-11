import { useEffect, useState } from "react";
import { loyaltyServices } from "../services";
import { DEFAULT_LOYALTY_THRESHOLDS, LoyaltyThresholds } from "../utils/loyalty";

export const useLoyaltyThresholds = () => {
  const [thresholds, setThresholds] = useState<LoyaltyThresholds>(DEFAULT_LOYALTY_THRESHOLDS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const data = await loyaltyServices.getThresholds();
        if (isMounted) setThresholds(data);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  return { thresholds, setThresholds, isLoading };
};
