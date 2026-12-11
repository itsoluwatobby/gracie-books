import { doc, getDoc, setDoc } from "firebase/firestore";
import { ApplicationDB } from "../firebase/config";
import { StorageModels } from "../utils/constants";
import { DEFAULT_LOYALTY_THRESHOLDS, LoyaltyThresholds } from "../utils/loyalty";

class LoyaltyServices {
  private docRef = doc(ApplicationDB, StorageModels.siteConfig, "loyaltyThresholds");

  public async getThresholds(): Promise<LoyaltyThresholds> {
    const snapshot = await getDoc(this.docRef);
    return snapshot.exists() ? (snapshot.data() as LoyaltyThresholds) : DEFAULT_LOYALTY_THRESHOLDS;
  }

  public async saveThresholds(thresholds: LoyaltyThresholds) {
    await setDoc(this.docRef, thresholds);
    return thresholds;
  }
}

export const loyaltyServices = new LoyaltyServices();
