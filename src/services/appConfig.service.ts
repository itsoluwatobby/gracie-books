import { doc, getDoc, setDoc } from "firebase/firestore";
import { ApplicationDB } from "../firebase/config";
import { StorageModels } from "../utils/constants";

class AppConfigServices {
  private docRef = doc(ApplicationDB, StorageModels.siteConfig, "appConfig");

  public async getConfig(): Promise<AppConfig | null> {
    const snapshot = await getDoc(this.docRef);
    return snapshot.exists() ? (snapshot.data() as AppConfig) : null;
  }

  public async saveConfig(config: AppConfig) {
    const payload: AppConfig = { ...config, updatedAt: new Date().toISOString() };
    await setDoc(this.docRef, payload);
    return payload;
  }
}

export const appConfigServices = new AppConfigServices();
