import { create } from "zustand";

interface FormState {
	isDirty: boolean;
	isSaving: boolean;
	setDirty: (dirty: boolean) => void;
	setSaving: (saving: boolean) => void;
}

export const useFormStore = create<FormState>((set) => ({
	isDirty: false,
	isSaving: false,
	setDirty: (dirty) => set({ isDirty: dirty }),
	setSaving: (saving) => set({ isSaving: saving }),
}));
