export interface Course {
    id: number;
    title: string;
    subtitle?: string;
    students: number;
    revenue?: number;
    progress?: number;
    status: 'Published' | 'Draft' | 'Rising' | 'Stable' | 'Top Rated';
    updatedAt?: string;
    category?: string;
    image: string;
    color: string;
    icon: string;
}

export interface Student {
    id: number;
    name: string;
    email: string;
    avatar: string;
    course: string;
    progress: number;
    status: 'Online' | 'Offline';
    lastActive: string;
}

export interface Assignment {
    id: number;
    title: string;
    course: string;
    module: string;
    dueDate: string;
    dueTime: string;
    submittedCount: number;
    totalCount: number;
    status: 'Active' | 'Closed';
    percentage: number;
}
