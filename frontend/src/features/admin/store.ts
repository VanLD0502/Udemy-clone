/**
 * Admin feature — Review feedback Zustand store.
 */
import { create } from "zustand";

export const toCamelCaseTag = (str: string) => {
	const words = str.split(/[\s_:-]+/).filter((w) => w.length > 0);
	return words
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
		.join("");
};

export type NoteCategory =
	| "basic-info"
	| "pricing"
	| "curriculum"
	| "intended-learners";

export interface StructuredFeedbackItem {
	tag: string;
	title: string;
	content: string;
}

export interface StructuredFeedback {
	basicInfo: StructuredFeedbackItem[];
	pricing: StructuredFeedbackItem[];
	curriculum: StructuredFeedbackItem[];
	intendedLearners: StructuredFeedbackItem[];
}

export interface FeedbackNote {
	id: string;
	tag: string;
	category: NoteCategory;
	content: string;
}

export interface FullFeedbackData {
	notes: FeedbackNote[];
	additionalMessage?: string;
}

interface ReviewStoreState {
	notes: FeedbackNote[];
	reviewStatus: string | null;
	isLocked: boolean;
	setReviewStatus: (status: string | null) => void;
	setIsLocked: (isLocked: boolean) => void;
	addNote: (tag: string) => string;
	removeNote: (id: string) => void;
	updateNoteContent: (id: string, content: string) => void;
	setNotes: (notes: FeedbackNote[]) => void;
	clearNotes: () => void;
}

const getCategoryForTag = (tag: string): NoteCategory => {
	const t = tag.toLowerCase();
	if (t.includes("price") || t.includes("pricing")) return "pricing";
	if (t.includes("lecture") || t.includes("chapter")) return "curriculum";
	if (
		t.includes("requirement") ||
		t.includes("learn") ||
		t.includes("audience") ||
		t.includes("intended")
	)
		return "intended-learners";
	return "basic-info";
};

export const useReviewStore = create<ReviewStoreState>((set, get) => ({
	notes: [],
	reviewStatus: null,
	isLocked: false,

	setReviewStatus: (status) => set({ reviewStatus: status }),
	setIsLocked: (isLocked) => set({ isLocked }),
	setNotes: (notes) => set({ notes }),

	addNote: (label) => {
		const tag = `@${toCamelCaseTag(label)}`;
		const existing = get().notes.find((n) => n.tag === tag);
		if (existing) return existing.id;

		const newNote: FeedbackNote = {
			id: Math.random().toString(36).substr(2, 9),
			tag,
			category: getCategoryForTag(tag),
			content: "",
		};

		set((state) => ({ notes: [...state.notes, newNote] }));
		return newNote.id;
	},

	removeNote: (id) =>
		set((state) => ({
			notes: state.notes.filter((n) => n.id !== id),
		})),

	updateNoteContent: (id, content) =>
		set((state) => ({
			notes: state.notes.map((n) =>
				n.id === id ? { ...n, content } : n,
			),
		})),

	clearNotes: () =>
		set({
			notes: [],
			reviewStatus: null,
			isLocked: false,
		}),
}));

export const parseStructuredFeedback = (
	notes: FeedbackNote[],
): StructuredFeedback => {
	const result: StructuredFeedback = {
		basicInfo: [],
		pricing: [],
		curriculum: [],
		intendedLearners: [],
	};

	notes.forEach((note) => {
		const item: StructuredFeedbackItem = {
			tag: note.tag,
			title: note.tag,
			content: note.content,
		};

		if (note.category === "basic-info") result.basicInfo.push(item);
		else if (note.category === "pricing") result.pricing.push(item);
		else if (note.category === "curriculum") result.curriculum.push(item);
		else if (note.category === "intended-learners")
			result.intendedLearners.push(item);
	});

	return result;
};
