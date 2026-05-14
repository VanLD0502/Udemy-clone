export interface User {
	id: string;
	username: string;
	fullName: string;
	email: string;
	avatarUrl?: string;
	role?: string;
	permissions?: string[];
}
