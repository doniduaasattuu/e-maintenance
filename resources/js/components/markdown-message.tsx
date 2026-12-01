import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type MarkdownMessageProps = {
    content: string;
};

export function MarkdownMessage({ content }: MarkdownMessageProps) {
    return (
        <div className="text-foreground max-w-full text-sm leading-7 wrap-break-word">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => <h1 className="mt-4 mb-2 text-xl font-bold first:mt-0">{children}</h1>,
                    h2: ({ children }) => <h2 className="mt-4 mb-2 text-lg font-semibold first:mt-0">{children}</h2>,
                    h3: ({ children }) => <h3 className="mt-3 mb-1.5 text-base font-semibold first:mt-0">{children}</h3>,
                    h4: ({ children }) => <h4 className="mt-3 mb-1 text-sm font-semibold first:mt-0">{children}</h4>,
                    p: ({ children }) => <p className="my-2.5 first:mt-0 last:mb-0">{children}</p>,
                    ul: ({ children }) => <ul className="my-2.5 list-disc space-y-1.5 pl-5">{children}</ul>,
                    ol: ({ children }) => <ol className="my-2.5 list-decimal space-y-1.5 pl-5">{children}</ol>,
                    li: ({ children }) => <li className="leading-7">{children}</li>,
                    hr: () => <hr className="border-border my-4" />,
                    blockquote: ({ children }) => (
                        <blockquote className="border-primary/40 text-muted-foreground my-3 border-l-2 pl-3.5 italic">{children}</blockquote>
                    ),
                    a: ({ href, children }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary font-medium underline underline-offset-4 hover:opacity-80"
                        >
                            {children}
                        </a>
                    ),
                    code: ({ className, children, ...props }) => {
                        const isBlock = Boolean(className?.includes('language-'));

                        if (!isBlock) {
                            return (
                                <code className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.85em]" {...props}>
                                    {children}
                                </code>
                            );
                        }

                        return (
                            <code
                                className={`bg-muted text-foreground block overflow-x-auto rounded-xl p-3.5 font-mono text-xs leading-6 ${className ?? ''}`}
                                {...props}
                            >
                                {children}
                            </code>
                        );
                    },
                    pre: ({ children }) => <pre className="my-3 overflow-hidden rounded-xl">{children}</pre>,
                    table: ({ children }) => (
                        <div className="my-3 overflow-x-auto rounded-lg border">
                            <table className="w-full border-collapse text-left text-xs">{children}</table>
                        </div>
                    ),
                    thead: ({ children }) => <thead className="bg-muted/70 text-muted-foreground">{children}</thead>,
                    th: ({ children }) => <th className="border-b px-3 py-2 font-semibold">{children}</th>,
                    td: ({ children }) => <td className="border-b px-3 py-2 align-top">{children}</td>,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
