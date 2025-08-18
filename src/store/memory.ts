import { v4 as uuid } from 'uuid';

export type DB = {
  items: any[];
  vendors: any[];
  customers: any[];
  locations: any[];
  stock: any[];
  grn: any[];
  shipment: any[];
  transfer: any[];
  count: any[];
  wo: any[];
  operations: any[];
};

export const db: DB = {
  items: [],
  vendors: [],
  customers: [],
  locations: [],
  stock: [],
  grn: [],
  shipment: [],
  transfer: [],
  count: [],
  wo: [],
  operations: [],
};

export function resetDB() {
  for (const key of Object.keys(db) as Array<keyof DB>) {
    // @ts-ignore
    db[key] = [];
  }
}

export function genId() {
  return uuid();
}

