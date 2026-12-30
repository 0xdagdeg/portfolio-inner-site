import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import 'highlight.js/styles/atom-one-dark.css';
import Window from '../os/Window';
import useInitialWindowSize from '../../hooks/useInitialWindowSize';
import posts, { BlogPost } from '../../assets/blog/posts';

export interface BlogProps extends WindowAppProps {}

type Category = 'all' | 'htb' | 'notes';

const difficultyColor: Record<NonNullable<BlogPost['difficulty']>, string> = {
    Easy: '#2e7d32',
    Medium: '#b26a00',
    Hard: '#c62828',
    Insane: '#6a1b9a',
};

const parseDate = (date: string): number => new Date(date).getTime() || 0;

const sortPosts = (items: BlogPost[]): BlogPost[] =>
    [...items].sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return parseDate(b.date) - parseDate(a.date);
    });

const getHeadings = (markdown: string): { id: string; text: string }[] => {
    const headingRegex = /^(#{1,3})\s+(.+?)\s*#*$/gm;
    const headings: { id: string; text: string }[] = [];
    let match = headingRegex.exec(markdown);

    while (match) {
        const text = match[2]
            .replace(/[`*_~[\]]/g, '')
            .replace(/\(https?:\/\/[^)]+\)/g, '')
            .trim();
        const id = text
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-');

        if (id) headings.push({ id, text });
        match = headingRegex.exec(markdown);
    }

    return headings;
};

const Blog: React.FC<BlogProps> = (props) => {
    const { initWidth, initHeight } = useInitialWindowSize({ margin: 120 });
    const navigate = useNavigate();
    const location = useLocation();
    let routeSlug: string | undefined;
    if (location.pathname.startsWith('/blog/')) {
        const raw = location.pathname.replace('/blog/', '');
        try {
            routeSlug = decodeURIComponent(raw);
        } catch {
            routeSlug = raw;
        }
    }

    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [query, setQuery] = useState<string>('');
    const [category, setCategory] = useState<Category>('all');
    const [lastSlug, setLastSlug] = useState<string>(sortPosts(posts)[0]?.slug || '');

    const orderedPosts = useMemo(() => sortPosts(posts), []);

    const selectedPost = useMemo(() => {
        if (routeSlug) {
            const match = posts.find((p) => p.slug === routeSlug);
            if (match) return match;
        }
        const fallback = posts.find((p) => p.slug === lastSlug);
        return fallback || orderedPosts[0];
    }, [routeSlug, orderedPosts, lastSlug]);

    useEffect(() => {
        if (selectedPost?.slug) setLastSlug(selectedPost.slug);
    }, [selectedPost]);

    const filteredPosts = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return orderedPosts.filter((post) => {
            const isHtb = post.tags.includes('htb') || Boolean(post.box);
            if (category === 'htb' && !isHtb) return false;
            if (category === 'notes' && isHtb) return false;

            if (!normalizedQuery) return true;

            return [
                post.title,
                post.box || '',
                post.os || '',
                post.difficulty || '',
                post.excerpt,
                ...post.tags,
            ]
                .join(' ')
                .toLowerCase()
                .includes(normalizedQuery);
        });
    }, [orderedPosts, query, category]);

    const headings = useMemo(() => getHeadings(content), [content]);

    const relatedPosts = useMemo(() => {
        if (!selectedPost) return [];
        return orderedPosts
            .filter((post) => post.slug !== selectedPost.slug)
            .map((post) => {
                const sharedTags = post.tags.filter((tag) =>
                    selectedPost.tags.includes(tag)
                ).length;
                const sameOs = post.os && post.os === selectedPost.os ? 1 : 0;
                const sameDifficulty =
                    post.difficulty && post.difficulty === selectedPost.difficulty
                        ? 1
                        : 0;
                return { post, score: sharedTags + sameOs + sameDifficulty };
            })
            .filter(({ score }) => score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map(({ post }) => post);
    }, [orderedPosts, selectedPost]);

    useEffect(() => {
        if (!selectedPost) return;
        let cancelled = false;
        setLoading(true);
        setError('');
        setContent('');
        const url = `${process.env.PUBLIC_URL}/blog/posts/${selectedPost.slug}.md`;

        fetch(url)
            .then((res) => {
                if (!res.ok) {
                    throw new Error(`Could not load post (${res.status})`);
                }
                return res.text();
            })
            .then((text) => {
                if (cancelled) return;
                setContent(text);
                setLoading(false);
            })
            .catch((err: Error) => {
                if (cancelled) return;
                setError(err.message || 'Failed to load post.');
                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [selectedPost]);

    const selectPost = (slug: string) => {
        navigate(`/blog/${slug}`);
        const reader = document.getElementById('blog-reader');
        if (reader) reader.scrollTop = 0;
    };

    return (
        <Window
            top={24}
            left={56}
            width={initWidth}
            height={initHeight}
            windowTitle="Writeup Explorer - 0xdagdeg"
            windowBarIcon="windowExplorerIcon"
            closeWindow={props.onClose}
            onInteract={props.onInteract}
            minimizeWindow={props.onMinimize}
            bottomLeftText={'© Copyright 2026 Yassine Chihi'}
        >
            <div className="site-page" style={styles.page}>
                <div style={styles.leftPane}>
                    <div style={styles.paneHeader}>
                        <p style={styles.paneHeaderText}>WRITEUPS</p>
                        <p style={styles.paneHeaderCount}>
                            {filteredPosts.length}/{posts.length}
                        </p>
                    </div>

                    <div style={styles.searchRow}>
                        <input
                            aria-label="Search writeups"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search..."
                            style={styles.searchInput}
                        />
                    </div>

                    <div style={styles.categoryRow}>
                        {(['all', 'htb', 'notes'] as Category[]).map((item) => (
                            <button
                                key={item}
                                type="button"
                                className="site-button"
                                onClick={() => setCategory(item)}
                                style={Object.assign(
                                    {},
                                   styles.categoryButton,
                                    category === item && styles.categoryButtonActive
                                )}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div style={styles.list}>
                        {filteredPosts.map((post) => {
                            const isActive = post.slug === selectedPost?.slug;
                            return (
                                <button
                                    key={post.slug}
                                    type="button"
                                    style={Object.assign(
                                        {},
                                        styles.listItem,
                                        isActive && styles.listItemActive
                                    )}
                                    onClick={() => selectPost(post.slug)}
                                >
                                    <p
                                        style={Object.assign(
                                            {},
                                            styles.listTitle,
                                            isActive && styles.listTitleActive
                                        )}
                                    >
                                        {post.pinned && (
                                            <span style={styles.pin}>*</span>
                                        )}
                                        {post.title}
                                    </p>
                                    <div style={styles.metaRow}>
                                        {post.difficulty && (
                                            <span
                                                style={Object.assign(
                                                    {},
                                                    styles.badge,
                                                    {
                                                        color: difficultyColor[
                                                            post.difficulty
                                                        ],
                                                        borderColor:
                                                            difficultyColor[
                                                                post.difficulty
                                                            ],
                                                    }
                                                )}
                                            >
                                                {post.difficulty}
                                            </span>
                                        )}
                                        {post.os && (
                                            <span
                                                style={Object.assign(
                                                    {},
                                                    styles.metaText,
                                                    isActive &&
                                                        styles.metaTextActive
                                                )}
                                            >
                                                {post.os}
                                            </span>
                                        )}
                                        <span
                                            style={Object.assign(
                                                {},
                                                styles.metaText,
                                                isActive && styles.metaTextActive
                                            )}
                                        >
                                            {post.date}
                                        </span>
                                    </div>
                                    <p
                                        style={Object.assign(
                                            {},
                                            styles.excerpt,
                                            isActive && styles.excerptActive
                                        )}
                                    >
                                        {post.excerpt}
                                    </p>
                                </button>
                            );
                        })}
                        {filteredPosts.length === 0 && (
                            <p style={styles.emptyListText}>No matching files.</p>
                        )}
                    </div>

                    {headings.length > 0 && (
                        <div style={styles.toc}>
                            <p style={styles.tocTitle}>ON THIS PAGE</p>
                            <div style={styles.tocList}>
                                {headings.map((heading) => (
                                    <a
                                        key={`${heading.id}-${heading.text}`}
                                        href={`#${heading.id}`}
                                        className="blog-toc-link"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            const target =
                                                document.getElementById(
                                                    heading.id
                                                );
                                            if (target) {
                                                target.scrollIntoView({
                                                    behavior: 'smooth',
                                                    block: 'start',
                                                });
                                            }
                                        }}
                                    >
                                        {heading.text}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div style={styles.rightPane}>
                    <div style={styles.toolbar}>
                        <div style={styles.toolbarLeft}>
                            <p style={styles.toolbarPath}>
                                C:\USERS\0XDAGDEG\DOCUMENTS\WRITEUPS
                                {selectedPost
                                    ? `\\${selectedPost.slug}.md`
                                    : ''}
                            </p>
                        </div>
                        <div style={styles.toolbarRight}>
                            {selectedPost?.tags.map((tag) => (
                                <span key={tag} style={styles.tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {selectedPost && (
                        <div style={styles.propertiesBar}>
                            <span style={styles.property}>
                                <b>TITLE:</b> {selectedPost.title}
                            </span>
                            <span style={styles.property}>
                                <b>BOX:</b> {selectedPost.box || 'N/A'}
                            </span>
                            <span style={styles.property}>
                                <b>OS:</b> {selectedPost.os || 'N/A'}
                            </span>
                            <span style={styles.property}>
                                <b>LEVEL:</b>{' '}
                                {selectedPost.difficulty || 'N/A'}
                            </span>
                        </div>
                    )}

                    <div style={styles.contentOuter}>
                        <div
                            id="blog-reader"
                            style={styles.contentInner}
                            className="blog-post-content"
                        >
                            {loading && (
                                <p style={styles.statusText}>Opening file...</p>
                            )}
                            {!loading && error && (
                                <div>
                                    <p style={styles.errorText}>
                                        Failed to load this file.
                                    </p>
                                    <p style={styles.statusText}>{error}</p>
                                </div>
                            )}
                            {!loading && !error && selectedPost && (
                                <>
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        rehypePlugins={[
                                            rehypeSlug,
                                            rehypeHighlight,
                                        ]}
                                    >
                                        {content}
                                    </ReactMarkdown>

                                    {relatedPosts.length > 0 && (
                                        <div style={styles.related}>
                                            <h3>RELATED FILES</h3>
                                            <div style={styles.relatedList}>
                                                {relatedPosts.map((post) => (
                                                    <button
                                                        key={post.slug}
                                                        type="button"
                                                        className="site-button"
                                                        onClick={() =>
                                                            selectPost(post.slug)
                                                        }
                                                        style={
                                                            styles.relatedButton
                                                        }
                                                    >
                                                        {post.title}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                            {!loading && !error && !selectedPost && (
                                <p style={styles.statusText}>
                                    No files found. Add one in{' '}
                                    <code>src/assets/blog/posts.ts</code>.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Window>
    );
};

const styles: StyleSheetCSS = {
    page: {
        flexDirection: 'row',
        backgroundColor: '#c0c0c0',
        width: '100%',
        height: '100%',
    },
    leftPane: {
        width: 300,
        minWidth: 220,
        maxWidth: 340,
        borderRight: '2px solid #808080',
        flexDirection: 'column',
        backgroundColor: '#d6d6d6',
        height: '100%',
    },
    paneHeader: {
        padding: '8px 12px',
        borderBottom: '1px solid #808080',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#c0c0c0',
        boxShadow: 'inset 1px 1px #ffffff, inset -1px -1px #7a7a7a',
    },
    paneHeaderText: {
        fontFamily: 'MSSerif',
        fontSize: 12,
        letterSpacing: 1,
        fontWeight: 'bold' as any,
    },
    paneHeaderCount: {
        fontFamily: 'MSSerif',
        fontSize: 12,
        color: '#444',
    },
    searchRow: {
        padding: '8px 8px 4px',
        flexDirection: 'column',
    },
    searchInput: {
        fontSize: 14,
        padding: '3px 6px',
    },
    categoryRow: {
        padding: '4px 8px 8px',
        flexDirection: 'row',
        gap: 4,
        borderBottom: '1px solid #a0a0a0',
    },
    categoryButton: {
        fontSize: 11,
        padding: '2px 8px',
        textTransform: 'uppercase',
        flex: 1,
    },
    categoryButtonActive: {
        backgroundColor: '#000080',
        color: '#fff',
    },
    list: {
        flexDirection: 'column',
        overflowY: 'auto',
        overflowX: 'hidden',
        flex: 1,
        minHeight: 120,
    },
    listItem: {
        flexDirection: 'column',
        padding: '10px 12px',
        borderBottom: '1px solid #a0a0a0',
        cursor: 'pointer',
        backgroundColor: '#e6e6e6',
        color: '#000',
        textAlign: 'left',
        alignItems: 'stretch',
        width: '100%',
        borderLeft: 'none',
        borderRight: 'none',
        borderTop: 'none',
        font: 'inherit',
    },
    listItemActive: {
        backgroundColor: '#000080',
        color: 'white',
    },
    listTitle: {
        fontFamily: 'MSSerif',
        fontSize: 14,
        fontWeight: 'bold' as any,
        color: '#000',
        lineHeight: 1.3,
    },
    listTitleActive: {
        color: '#fff',
    },
    pin: {
        color: '#000080',
        marginRight: 4,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
        marginBottom: 6,
        flexWrap: 'wrap',
    },
    badge: {
        fontFamily: 'MSSerif',
        fontSize: 10,
        padding: '1px 5px',
        border: '1px solid',
        backgroundColor: '#f2f2f2',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    metaText: {
        fontFamily: 'MSSerif',
        fontSize: 11,
        color: '#555',
    },
    metaTextActive: {
        color: '#d6d6ff',
    },
    excerpt: {
        fontFamily: 'MSSerif',
        fontSize: 12,
        color: '#333',
        lineHeight: 1.4,
    },
    excerptActive: {
        color: '#d6d6ff',
    },
    emptyListText: {
        fontFamily: 'MSSerif',
        fontSize: 12,
        padding: 12,
        color: '#444',
    },
    toc: {
        flexDirection: 'column',
        maxHeight: 150,
        overflowY: 'auto',
        borderTop: '1px solid #808080',
        padding: '8px 12px',
        backgroundColor: '#cfcfcf',
    },
    tocTitle: {
        fontFamily: 'MSSerif',
        fontSize: 10,
        letterSpacing: 1,
        marginBottom: 4,
    },
    tocList: {
        flexDirection: 'column',
        gap: 2,
    },
    rightPane: {
        flex: 1,
        flexDirection: 'column',
        minWidth: 0,
        height: '100%',
        backgroundColor: '#c0c0c0',
    },
    toolbar: {
        padding: '8px 12px',
        borderBottom: '1px solid #808080',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#c0c0c0',
        boxShadow: 'inset 1px 1px #ffffff, inset -1px -1px #7a7a7a',
        minHeight: 36,
    },
    toolbarLeft: {
        alignItems: 'center',
        minWidth: 0,
    },
    toolbarPath: {
        fontFamily: 'Terminal, MSSerif, monospace',
        fontSize: 12,
        color: '#111',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    toolbarRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        flexShrink: 0,
        marginLeft: 12,
    },
    tag: {
        fontFamily: 'MSSerif',
        fontSize: 10,
        padding: '2px 6px',
        backgroundColor: '#dcdcdc',
        border: '1px solid #808080',
        boxShadow: 'inset 1px 1px #ffffff, inset -1px -1px #7a7a7a',
        textTransform: 'lowercase',
    },
    propertiesBar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        padding: '7px 12px',
        borderBottom: '1px solid #a0a0a0',
        backgroundColor: '#dedede',
        fontFamily: 'MSSerif',
        fontSize: 12,
    },
    property: {
        fontFamily: 'MSSerif',
        fontSize: 11,
        color: '#333',
        whiteSpace: 'nowrap',
    },
    contentOuter: {
        flex: 1,
        padding: 8,
        minHeight: 0,
        flexDirection: 'column',
    },
    contentInner: {
        flex: 1,
        backgroundColor: '#ffffff',
        border: '2px solid',
        borderColor: '#808080 #ffffff #ffffff #808080',
        boxShadow: 'inset 1px 1px #404040, inset -1px -1px #dfdfdf',
        padding: 24,
        overflowY: 'auto',
        overflowX: 'hidden',
        flexDirection: 'column',
        minHeight: 0,
    },
    statusText: {
        fontFamily: 'MSSerif',
        fontSize: 14,
        color: '#333',
    },
    errorText: {
        fontFamily: 'MSSerif',
        fontSize: 14,
        color: '#b00000',
        marginBottom: 8,
    },
    related: {
        marginTop: 40,
        paddingTop: 16,
        borderTop: '2px solid #000080',
        flexDirection: 'column',
    },
    relatedList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 12,
    },
    relatedButton: {
        fontSize: 12,
        padding: '4px 10px',
    },
};

export default Blog;
