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

const posts: BlogPost[] = [
    {
        slug: 'htb-writeup-template',
        title: 'HTB: Example',
        date: '2026-12-18',
        box: 'Example',
        os: 'Linux',
        difficulty: 'Easy',
        tags: ['htb', 'linux', 'web', 'template'],
        excerpt:
            'A complete writeup template for HackTheBox machines, with recon, foothold, privesc, flags, and lessons learned.',
        pinned: true,
    },
    {
        slug: 'welcome',
        title: 'Welcome to the Writeups',
        date: '2026-12-17',
        tags: ['meta'],
        excerpt:
            'What this space is for, and how I publish HackTheBox machine writeups here.',
    },
];

export default posts;
