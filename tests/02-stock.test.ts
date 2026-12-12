import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

function makeDesk(amounts: Partial<Record<Item, number>> = {}): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    const quantity = amounts[item];
    if (quantity !== undefined) {
      desk.addStock(item, quantity);
    }
  }
  return desk;
}

describe("Feature 2: Stock", () => {
  describe("R11: 5 items, starting at 0", () => {
    it("R11-a: a new desk has 0 of every item", () => {
      const desk = createRationDesk();
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R11-b: adding rice changes only rice", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", 50)).toMatchObject({ ok: true });
      expect(desk.getStock()).toEqual({ flour: 0, rice: 50, sugar: 0, oil: 0, daal: 0 });
    });
  });

  describe("R12: adding stock", () => {
    it("R12-a: adding 50 rice is accepted and saved", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", 50)).toMatchObject({ ok: true });
      expect(desk.getStock().rice).toBe(50);
    });

    it("R12-b: adding 0 is refused", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", 0)).toMatchObject({ ok: false });
      expect(desk.getStock().rice).toBe(0);
    });

    it("R12-c: adding -5 is refused", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", -5)).toMatchObject({ ok: false });
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R12-d: adding 2.5 is refused", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", 2.5)).toMatchObject({ ok: false });
      expect(desk.getStock().rice).toBe(0);
    });

    it("R12-e: adding 1 is accepted", () => {
      const desk = createRationDesk();
      expect(desk.addStock("rice", 1)).toMatchObject({ ok: true });
      expect(desk.getStock().rice).toBe(1);
    });

    it("R12-f: wheat is not one of the 5 items and is refused", () => {
      const desk = createRationDesk();
      expect(desk.addStock("wheat", 10)).toMatchObject({ ok: false });
      expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    });

    it("R12-g: a second add goes on top of the first", () => {
      const desk = makeDesk({ rice: 10 });
      expect(desk.addStock("rice", 5)).toMatchObject({ ok: true });
      expect(desk.getStock().rice).toBe(15);
    });
  });

  describe("R14: running low", () => {
    it("R14-a: a new desk lists all 5 items as low, in the fixed order", () => {
      const desk = createRationDesk();
      expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    });

    it("R14-b: exactly 20 is low", () => {
      const desk = makeDesk({ flour: 20, rice: 21, sugar: 21, oil: 21, daal: 21 });
      expect(desk.getLowStockItems()).toEqual(["flour"]);
    });

    it("R14-c: 19 is low", () => {
      const desk = makeDesk({ flour: 19, rice: 21, sugar: 21, oil: 21, daal: 21 });
      expect(desk.getLowStockItems()).toEqual(["flour"]);
    });

    it("R14-d: 21 is not low", () => {
      const desk = makeDesk({ flour: 21, rice: 21, sugar: 21, oil: 21, daal: 21 });
      expect(desk.getLowStockItems()).toEqual([]);
    });

    it("R14-e: adding 1 takes flour off the warning", () => {
      const desk = makeDesk({ flour: 20, rice: 21, sugar: 21, oil: 21, daal: 21 });
      expect(desk.addStock("flour", 1)).toMatchObject({ ok: true });
      expect(desk.getStock().flour).toBe(21);
      expect(desk.getLowStockItems()).toEqual([]);
    });

    it("R14-f: every low item is listed, in the fixed order", () => {
      const desk = makeDesk({ flour: 10, rice: 21, sugar: 21, oil: 0, daal: 21 });
      expect(desk.getLowStockItems()).toEqual(["flour", "oil"]);
    });
  });

  describe("R15: stock never below 0", () => {
    it("R15-a: a refused add leaves the stock unchanged", () => {
      const desk = makeDesk({ flour: 3 });
      expect(desk.addStock("flour", -5)).toMatchObject({ ok: false });
      expect(desk.getStock().flour).toBe(3);
    });
  });
});
