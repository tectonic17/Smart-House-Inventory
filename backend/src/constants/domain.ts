export const UNITS = {g:{dimension:'mass',factor:1},kg:{dimension:'mass',factor:1000},ml:{dimension:'volume',factor:1},L:{dimension:'volume',factor:1000},pcs:{dimension:'count',factor:1}} as const;
export type Unit = keyof typeof UNITS;
export const CATEGORIES = ['Pantry','Dairy & Eggs','Produce','Beverages','Frozen','Household','Personal Care','Other'] as const;
export const THRESHOLDS = {low:7,buyNow:2,month:30} as const;
