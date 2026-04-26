import { create } from "zustand";

export interface CustomActionConfig {
    label: string;
    onClick: () => void;
    icon?: any;
}

interface FormState {
	isDirty: boolean;
	isSaving: boolean;
    saveAction: (() => void) | null;
    customAction: CustomActionConfig | null;
	setDirty: (dirty: boolean) => void;
	setSaving: (saving: boolean) => void;
    setSaveAction: (action: (() => void) | null) => void;
    setCustomAction: (action: CustomActionConfig | null) => void;
}

export const useFormStore = create<FormState>((set) => ({
	isDirty: false,
	isSaving: false,
    saveAction: null,
    customAction: null,
	setDirty: (dirty) => set({ isDirty: dirty }),
	setSaving: (saving) => set({ isSaving: saving }),
    setSaveAction: (action) => set({ saveAction: action }),
    setCustomAction: (action) => set({ customAction: action })
}));
