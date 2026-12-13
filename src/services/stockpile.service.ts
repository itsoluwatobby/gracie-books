import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  runTransaction,
} from "firebase/firestore";
import axios from "axios";
import { nanoid } from "nanoid/non-secure";
import { ApplicationDB } from "../firebase/config";
import { StorageModels, STOCKPILE_HOLD_DAYS } from "../utils/constants";

type AddItemsParams = {
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  orderId: string;
  items: CartItem[];
};

class StockPileServices {
  private stockpilesRef = collection(ApplicationDB, StorageModels.stockpiles);
  private slotsRef = collection(ApplicationDB, StorageModels.stockpileSlots);

  public async getActivePileForUser(userId: string): Promise<StockPile | null> {
    const q = query(
      this.stockpilesRef,
      where("userId", "==", userId),
      where("status", "==", "active"),
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return { ...docSnap.data(), id: docSnap.id } as StockPile;
  };

  public async getPile(pileId: string): Promise<StockPile | null> {
    const docSnap = await getDoc(doc(this.stockpilesRef, pileId));
    return docSnap.exists() ? ({ ...docSnap.data(), id: docSnap.id } as StockPile) : null;
  };

  // All currently-active piles, soonest-to-expire first — admins need to see
  // what's closest to being forfeited at the top.
  //
  // Sorted client-side rather than via Firestore's orderBy: combining a where()
  // on "status" with an orderBy() on a different field ("expiresAt") requires a
  // composite index, which doesn't exist yet and can't be created on the fly.
  public async getAllActivePiles(): Promise<StockPile[]> {
    const q = query(this.stockpilesRef, where("status", "==", "active"));
    const snapshot = await getDocs(q);
    const piles: StockPile[] = [];
    snapshot.forEach((docSnap) => piles.push({ ...docSnap.data(), id: docSnap.id } as StockPile));
    return piles.sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());
  };

  // A user can only ever have one ACTIVE pile. New "add to stockpile" checkouts
  // merge into that existing pile instead of starting a second one; once a pile
  // is closed (fulfilled/cancelled) the next addition starts a fresh one.
  //
  // Run as a transaction against a per-user "slot" doc (keyed by userId, so it's
  // directly gettable without a query) so two concurrent checkouts can't both
  // see "no active pile" and each create one.
  public async addItemsToPile({ userId, customerName, customerPhone, customerEmail, orderId, items }: AddItemsParams): Promise<StockPile> {
    const now = new Date().toISOString();
    const newItems: StockPileItem[] = items.map((item) => ({
      id: nanoid(),
      book: item.book,
      quantity: item.quantity,
      price: item.price,
      orderId,
      addedAt: now,
    }));

    const slotRef = doc(this.slotsRef, userId);

    return runTransaction(ApplicationDB, async (transaction) => {
      const slotSnap = await transaction.get(slotRef);
      const activePileId = slotSnap.exists() ? (slotSnap.data().activePileId as string | undefined) : undefined;

      if (activePileId) {
        const pileRef = doc(this.stockpilesRef, activePileId);
        const pileSnap = await transaction.get(pileRef);
        if (pileSnap.exists() && pileSnap.data().status === "active") {
          const existingPile = { ...pileSnap.data(), id: pileSnap.id } as StockPile;
          const updatedItems = [...existingPile.items, ...newItems];
          transaction.update(pileRef, { items: updatedItems, updatedAt: now });
          return { ...existingPile, items: updatedItems, updatedAt: now };
        }
      }

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + STOCKPILE_HOLD_DAYS);

      const newPileRef = doc(this.stockpilesRef);
      const newPile: StockPile = {
        id: newPileRef.id,
        userId,
        customerName,
        customerPhone,
        customerEmail,
        items: newItems,
        status: "active",
        createdAt: now,
        expiresAt: expiresAt.toISOString(),
        updatedAt: now,
      };
      transaction.set(newPileRef, newPile);
      transaction.set(slotRef, { activePileId: newPileRef.id });
      return newPile;
    });
  };

  public async closePile(pileId: string, status: Extract<StockPileStatus, "fulfilled" | "cancelled">) {
    const now = new Date().toISOString();
    const pileRef = doc(this.stockpilesRef, pileId);

    await runTransaction(ApplicationDB, async (transaction) => {
      const pileSnap = await transaction.get(pileRef);
      if (!pileSnap.exists()) return;

      transaction.update(pileRef, { status, closedAt: now, updatedAt: now });

      const { userId } = pileSnap.data() as StockPile;
      transaction.delete(doc(this.slotsRef, userId));
    });
  };

  // Backed by the audio-book-server backend, which looks up the pile in Firestore,
  // sends the actual email via Resend, and stamps lastReminderSentAt.
  public async sendReminderEmail(pileId: string): Promise<void> {
    await axios.post(
      `${import.meta.env.VITE_BACKEND_BASE_URL}/stockpile/send-reminder`,
      { pileId },
      { headers: { "x-api-key": import.meta.env.VITE_BACKEND_API_KEY } },
    );
  };
}

export const stockpileServices = new StockPileServices();
