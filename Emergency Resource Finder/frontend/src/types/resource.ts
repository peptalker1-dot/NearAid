export type Category = "Hospital" | "Clinic" | "Pharmacy" | "Police" | "Fire" | "Blood bank" | "Shelter";
export interface Resource { name: string; category: Category; area: string; services: string; id?: string; km?: number; phone?: string; lat?: number; lon?: number }
