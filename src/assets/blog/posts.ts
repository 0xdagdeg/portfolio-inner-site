export interface BlogPost {
    slug: string;
    title: string;
    date: string;
    box?: string;
    os?: 'Linux' | 'Windows' | 'Other';
    difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Insane';
    tags: string[];
    excerpt: string;
    pinned?: boolean;
}

const posts: BlogPost[] = [];

export default posts;
