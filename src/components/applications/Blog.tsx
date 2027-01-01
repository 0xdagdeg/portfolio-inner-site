import React, { useEffect, useMemo, useState } from 'react';
import { Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import 'highlight.js/styles/atom-one-dark.css';
import powershell from 'highlight.js/lib/languages/powershell';
import dos from 'highlight.js/lib/languages/dos';
import bash from 'highlight.js/lib/languages/bash';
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

interface WriteupViewProps {
    post: BlogPost;
    orderedPosts: BlogPost[];
    onSelect: (slug: string) => void;
}

const WriteupView: React.FC<WriteupViewProps> = ({
    post,
    orderedPosts,
    onSelect,
}) => {
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError('');
        setContent('');
        const url = `${process.env.PUBLIC_URL}/blog/posts/${post.slug}.md`;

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
    }, [post.slug]);

    const headings = useMemo(() => getHeadings(content), [content]);

    const relatedPosts = useMemo(() => {
        return orderedPosts
            .filter((p) => p.slug !== post.slug)
            .map((p) => {
                const sharedTags = p.tags.filter((tag) =>
                    post.tags.includes(tag)
                ).length;
                const sameOs = p.os && p.os === post.os ? 1 : 0;
                const sameDifficulty =
                    p.difficulty && p.difficulty === post.difficulty ? 1 : 0;
                return { post: p, score: sharedTags + sameOs + sameDifficulty };
            })
            .filter(({ score }) => score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map(({ post: p }) => p);
    }, [orderedPosts, post]);

    return (
        <div style={styles.contentOuter}>
            <div style={styles.readerLayout}>
                <div style={styles.readerMain}>
                    <div style={styles.propertiesBar}>
                        <span style={styles.property}>
                            <b>TITLE:</b> {post.title}
                        </span>
                        <span style={styles.property}>
                            <b>BOX:</b> {post.box || 'N/A'}
                        </span>
                        <span style={styles.property}>
                            <b>OS:</b> {post.os || 'N/A'}
                        </span>
                        <span style={styles.property}>
                            <b>LEVEL:</b> {post.difficulty || 'N/A'}
                        </span>
                    </div>
                    <div
                        id="blog-reader"
                        style={styles.contentInner}
                        className="blog-post-content"
                    >
                        {loading && <p style={styles.statusText}>Opening file...</p>}
                        {!loading && error && (
                            <div>
                                <p style={styles.errorText}>Failed to load this file.</p>
                                <p style={styles.statusText}>{error}</p>
                            </div>
                        )}
                        {!loading && !error && (
                            <>
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    rehypePlugins={[rehypeRaw, rehypeSlug, [rehypeHighlight, { ignoreMissing: true, languages: { powershell, dos, bash } }]]}
                                >
                                    {content}
                                </ReactMarkdown>

                                {relatedPosts.length > 0 && (
                                    <div style={styles.related}>
                                        <h3>RELATED FILES</h3>
                                        <div style={styles.relatedList}>
                                            {relatedPosts.map((p) => (
                                                <button
                                                    key={p.slug}
                                                    type="button"
                                                    className="site-button"
                                                    onClick={() => onSelect(p.slug)}
                                                    style={styles.relatedButton}
                                                >
                                                    {p.title}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
                {headings.length > 0 && !loading && !error && (
                    <div style={styles.tocSide}>
                        <p style={styles.tocSideTitle}>JUMP TO</p>
                        <div style={styles.tocSideList}>
                            {headings.map((heading) => (
                                <a
                                    key={`${heading.id}-${heading.text}`}
                                    href={`#${heading.id}`}
                                    className="blog-toc-link"
                                    onClick={(event) => {
                                        event.preventDefault();
                                        const target = document.getElementById(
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
        </div>
    );
};

interface WriteupRouteProps {
    orderedPosts: BlogPost[];
    onSelect: (slug: string) => void;
}

const WriteupRoute: React.FC<WriteupRouteProps> = ({
    orderedPosts,
    onSelect,
}) => {
    const { slug } = useParams<{ slug: string }>();
    const post = posts.find((p) => p.slug === slug);

    if (!post) {
        return <WriteupNotFound attemptedSlug={slug} onSelect={onSelect} orderedPosts={orderedPosts} />;
    }

    return <WriteupView post={post} orderedPosts={orderedPosts} onSelect={onSelect} />;
};

interface WriteupIndexProps {
    orderedPosts: BlogPost[];
}

const WriteupIndex: React.FC<WriteupIndexProps> = ({ orderedPosts }) => {
    const navigate = useNavigate();

    useEffect(() => {
        if (orderedPosts[0]) {
            navigate(`/blog/${orderedPosts[0].slug}`, { replace: true });
        }
    }, [orderedPosts, navigate]);

    return (
        <div style={styles.contentOuter}>
            <div style={styles.contentInner} className="blog-post-content">
                <p style={styles.statusText}>
                    {orderedPosts.length > 0
                        ? 'Opening first writeup...'
                        : 'No writeups yet. Add one in src/assets/blog/posts.ts.'}
                </p>
            </div>
        </div>
    );
};

interface WriteupNotFoundProps {
    attemptedSlug?: string;
    orderedPosts: BlogPost[];
    onSelect: (slug: string) => void;
}

const WriteupNotFound: React.FC<WriteupNotFoundProps> = ({
    attemptedSlug,
    orderedPosts,
    onSelect,
}) => {
    return (
        <div style={styles.contentOuter}>
            <div style={styles.notFound}>
                <p style={styles.notFoundCode}>C:\WRITEUPS&gt; TYPE {attemptedSlug || 'file'}.md</p>
                <h2 style={styles.notFoundTitle}>FILE NOT FOUND</h2>
                <p style={styles.notFoundText}>
                    The writeup "{attemptedSlug || 'unknown'}" does not exist or was moved.
                </p>
                <p style={styles.notFoundHint}>
                    Pick a file from the list on the left, or open the latest writeup.
                </p>
                {orderedPosts[0] && (
                    <button
                        type="button"
                        className="site-button"
                        onClick={() => onSelect(orderedPosts[0].slug)}
                        style={{ marginTop: 16, alignSelf: 'flex-start' }}
                    >
                        Open latest writeup
                    </button>
                )}
            </div>
        </div>
    );
};

const Blog: React.FC<BlogProps> = (props) => {
    const { initWidth, initHeight } = useInitialWindowSize({ margin: 120 });
    const navigate = useNavigate();
    const location = useLocation();
    const [query, setQuery] = useState<string>('');
    const [category, setCategory] = useState<Category>('all');

    const orderedPosts = useMemo(() => sortPosts(posts), []);

    let activeSlug: string | undefined;
    if (location.pathname.startsWith('/blog/')) {
        const raw = location.pathname.replace('/blog/', '').split('/')[0] || '';
        try {
            activeSlug = decodeURIComponent(raw);
        } catch {
            activeSlug = raw;
        }
    }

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

    const selectedPost = posts.find((p) => p.slug === activeSlug);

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
                            const isActive = post.slug === activeSlug;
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
                </div>

                <div style={styles.rightPane}>
                    <div style={styles.toolbar}>
                        <div style={styles.toolbarLeft}>
                            <p style={styles.toolbarPath}>
                                C:\USERS\0XDAGDEG\DOCUMENTS\WRITEUPS
                                {activeSlug ? `\\${activeSlug}.md` : ''}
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

                    <Routes>
                        <Route
                            path="/blog"
                            element={
                                <WriteupIndex orderedPosts={orderedPosts} />
                            }
                        />
                        <Route
                            path="/blog/:slug"
                            element={
                                <WriteupRoute
                                    orderedPosts={orderedPosts}
                                    onSelect={selectPost}
                                />
                            }
                        />
                        <Route
                            path="/blog/*"
                            element={
                                <WriteupNotFound
                                    orderedPosts={orderedPosts}
                                    onSelect={selectPost}
                                />
                            }
                        />
                        <Route
                            path="*"
                            element={
                                <WriteupIndex orderedPosts={orderedPosts} />
                            }
                        />
                    </Routes>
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
    readerLayout: {
        flex: 1,
        minHeight: 0,
        flexDirection: 'row',
    },
    readerMain: {
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        flexDirection: 'column',
    },
    tocSide: {
        width: 180,
        minWidth: 140,
        maxWidth: 220,
        marginLeft: 8,
        border: '2px solid',
        borderColor: '#808080 #ffffff #ffffff #808080',
        boxShadow: 'inset 1px 1px #404040, inset -1px -1px #dfdfdf',
        backgroundColor: '#efefef',
        padding: 8,
        overflowY: 'auto',
        overflowX: 'hidden',
        flexShrink: 0,
        flexDirection: 'column',
    },
    tocSideTitle: {
        fontFamily: 'MSSerif',
        fontSize: 10,
        fontWeight: 'bold' as any,
        letterSpacing: 1,
        color: '#000080',
        marginBottom: 8,
        paddingBottom: 4,
        borderBottom: '1px solid #a0a0a0',
    },
    tocSideList: {
        flexDirection: 'column',
        gap: 4,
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
    notFound: {
        flex: 1,
        backgroundColor: '#ffffff',
        border: '2px solid',
        borderColor: '#808080 #ffffff #ffffff #808080',
        boxShadow: 'inset 1px 1px #404040, inset -1px -1px #dfdfdf',
        padding: 32,
        flexDirection: 'column',
        minHeight: 0,
    },
    notFoundCode: {
        fontFamily: 'Terminal, monospace',
        fontSize: 14,
        color: '#000080',
        marginBottom: 16,
    },
    notFoundTitle: {
        fontFamily: 'MillenniumBold, MSSerif, serif',
        fontSize: 28,
        color: '#000080',
        marginBottom: 12,
    },
    notFoundText: {
        fontFamily: 'MSSerif',
        fontSize: 14,
        color: '#333',
        marginBottom: 8,
        lineHeight: 1.5,
    },
    notFoundHint: {
        fontFamily: 'MSSerif',
        fontSize: 13,
        color: '#555',
        lineHeight: 1.5,
    },
};

export default Blog;
