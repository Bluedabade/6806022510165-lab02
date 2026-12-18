import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import { listAvailable, addItem, borrowItem, returnItem, removeItem } from "../domain/borrowRules";

const USER_ID = "ก้อง";

const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (list instanceof HTMLUListElement === false) throw new Error("ไม่พบ equipment-list");
if (summary instanceof HTMLParagraphElement === false) throw new Error("ไม่พบ summary");
if (message instanceof HTMLParagraphElement === false) throw new Error("ไม่พบ message");
if (form instanceof HTMLFormElement === false) throw new Error("ไม่พบ add-form");
if (input instanceof HTMLInputElement === false) throw new Error("ไม่พบ new-name");

let items: Equipment[] = loadItems();

const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// CP5
const render = (current: readonly Equipment[]): void => {
  list.replaceChildren();
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;

  for (const item of current) {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = item.status === "available"
      ? `${item.name} · ว่าง`
      : `${item.name} · ${item.borrowedBy}ยืม`;

    const borrowButton = document.createElement("button");
    borrowButton.textContent = item.status === "available" ? "ยืม" : "คืน";
    borrowButton.dataset.action = item.status === "available" ? "borrow" : "return";
    borrowButton.dataset.id = String(item.id);

    const removeButton = document.createElement("button");
    removeButton.textContent = "ลบ";
    removeButton.dataset.action = "remove";
    removeButton.dataset.id = String(item.id);

    li.append(label, borrowButton, removeButton);
    list.append(li);
  }
};

// CP6
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, input.value);
    saveItems(items);
    render(items);
    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (button instanceof HTMLButtonElement === false) return;

  const id = Number(button.dataset.id);
  try {
    switch (button.dataset.action) {
      case "borrow":
        items = borrowItem(items, id, USER_ID);
        break;
      case "return":
        items = returnItem(items, id);
        break;
      case "remove":
        items = removeItem(items, id);
        break;
      default:
        return;
    }
    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
