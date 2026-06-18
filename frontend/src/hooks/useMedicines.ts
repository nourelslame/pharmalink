import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import api from '../lib/api';

// ─── Types ─────────────────────────────────────────────────────────────────

export type DosageForm =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'injection'
  | 'cream'
  | 'drops'
  | 'inhaler'
  | 'suppository'
  | 'patch'
  | 'powder';

export interface Medicine {
  _id: string;
  nameFr: string;
  nameAr: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  strength: string;
  dosageForms: DosageForm[];
  prescriptionRequired: boolean;
  description?: string;
  descriptionAr?: string;
  imageUrl?: string;
  isActive: boolean;
  pharmacyCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type MedicineCategory =
  | 'antibiotics'
  | 'analgesics'
  | 'antihypertensives'
  | 'antidiabetics'
  | 'antihistamines'
  | 'vitamins'
  | 'cardiovascular'
  | 'dermatology'
  | 'gastrointestinal'
  | 'respiratory'
  | 'neurology'
  | 'oncology'
  | 'ophthalmology'
  | 'other';

export interface MedicinesListParams {
  search?: string;
  category?: MedicineCategory | '';
  page?: number;
  limit?: number;
}

export interface MedicinesListResponse {
  data: Medicine[];
  total: number;
  page: number;
  totalPages: number;
}

export interface CreateMedicinePayload {
  nameFr: string;
  nameAr: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  strength: string;
  dosageForms: DosageForm[];
  prescriptionRequired: boolean;
  description?: string;
  descriptionAr?: string;
  imageUrl?: string;
}

export type UpdateMedicinePayload = Partial<CreateMedicinePayload> & {
  isActive?: boolean;
};

export interface PharmacyStock {
  _id: string;
  pharmacy: {
    _id: string;
    name: string;
    address: string;
    wilaya: string;
    phone: string;
    openingHours?: string;
    isOpen?: boolean;
  };
  price: number;
  quantity: number;
  expiryDate: string;
}

// ─── Query Keys ────────────────────────────────────────────────────────────

export const medicineKeys = {
  all: ['medicines'] as const,
  lists: () => [...medicineKeys.all, 'list'] as const,
  list: (params: MedicinesListParams) =>
    [...medicineKeys.lists(), params] as const,
  details: () => [...medicineKeys.all, 'detail'] as const,
  detail: (id: string) => [...medicineKeys.details(), id] as const,
  pharmacies: (id: string) =>
    [...medicineKeys.detail(id), 'pharmacies'] as const,
};

// ─── Hooks ─────────────────────────────────────────────────────────────────

/** Paginated / filtered medicines list */
export function useMedicinesList(params: MedicinesListParams = {}) {
  return useQuery({
    queryKey: medicineKeys.list(params),
    queryFn: async (): Promise<MedicinesListResponse> => {
      const { data } = await api.get<{ data: MedicinesListResponse }>(
        '/medicines',
        { params }
      );
      return data.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2, // 2 min
  });
}

/** Single medicine detail */
export function useMedicine(id: string) {
  return useQuery({
    queryKey: medicineKeys.detail(id),
    queryFn: async (): Promise<Medicine> => {
      const { data } = await api.get<{ data: Medicine }>(`/medicines/${id}`);
      return data.data;
    },
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
}

/** Pharmacies that stock a medicine */
export function useMedicinePharmacies(medicineId: string) {
  return useQuery({
    queryKey: medicineKeys.pharmacies(medicineId),
    queryFn: async (): Promise<PharmacyStock[]> => {
      const { data } = await api.get<{ data: PharmacyStock[] }>(
        `/pharmacies`,
        { params: { medicine: medicineId } }
      );
      return data.data;
    },
    enabled: Boolean(medicineId),
    staleTime: 1000 * 60 * 1,
  });
}

/** Create medicine (admin) */
export function useCreateMedicine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateMedicinePayload): Promise<Medicine> => {
      const { data } = await api.post<{ data: Medicine }>('/medicines', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: medicineKeys.lists() });
    },
  });
}

/** Update / patch medicine (admin) */
export function useUpdateMedicine(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateMedicinePayload): Promise<Medicine> => {
      const { data } = await api.patch<{ data: Medicine }>(
        `/medicines/${id}`,
        payload
      );
      return data.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: medicineKeys.lists() });
      queryClient.setQueryData(medicineKeys.detail(updated._id), updated);
    },
  });
}

/** Discontinue (soft-delete) medicine (admin) */
export function useDiscontinueMedicine() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await api.patch(`/medicines/${id}`, { isActive: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: medicineKeys.lists() });
    },
  });
}
