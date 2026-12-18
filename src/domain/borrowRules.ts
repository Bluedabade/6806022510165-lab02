import type { Equipment } from "../types";

export const MAX_BORROW = 3;

function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
  const item = items.find((item) => item.id === id);
  return item?.status === "available" && countHeld(items, userId) < MAX_BORROW;
}

export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {
  if (canBorrow(items, id, userId) === false) {
    throw new Error("ยืมไม่ได้ อุปกรณ์ไม่ว่างหรือยืมครบ 3 ชิ้นแล้ว");
  }
  return items.map((item) => item.id === id
    ? { ...item, status: "borrowed", borrowedBy: userId }
    : item);
}

export function returnItem(items: readonly Equipment[], id: number): Equipment[] {
  const item = items.find((item) => item.id === id);
  if (item?.status !== "borrowed") throw new Error("ไม่พบอุปกรณ์ที่ถูกยืม");
  return items.map((item) => item.id === id
    ? { ...item, status: "available", borrowedBy: undefined }
    : item);
}

export function addItem(items: readonly Equipment[], name: string): Equipment[] {
  const trimmedName = name.trim();
  if (trimmedName === "") throw new Error("กรุณากรอกชื่ออุปกรณ์");
  const id = Math.max(0, ...items.map((item) => item.id)) + 1;
  return [...items, { id, name: trimmedName, status: "available" }];
}

export function removeItem(items: readonly Equipment[], id: number): Equipment[] {
  return items.filter((item) => item.id !== id);
}
