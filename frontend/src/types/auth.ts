import type { User } from "./user";

export interface AuthState {
	accessToken: string;
	user: User | null;
	setAccessToken: (token: string) => void;
	clearState: () => void;
	fetchMe: () => Promise<void>;
	login: (username: string, password: string) => Promise<void>;
	logout: () => Promise<void>;
	setUser: (user: User) => void;
}
