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
        slug: 'htb-darktrust',
        title: 'HTB: DarkTrust',
        date: '2026-12-16',
        box: 'DarkTrust',
        os: 'Windows',
        difficulty: 'Medium',
        tags: ['htb', 'windows', 'web', 'privesc'],
        excerpt:
            'Windows Server 2025 box: NemesIIS foothold, WinSCP credential recovery, and TrustFall CBS escalation to SYSTEM.',
    },
];

export default posts;
