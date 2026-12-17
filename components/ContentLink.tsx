import type { ReactNode } from "react";

// CMS links and Markdown share the same behavior, including in the editor.
export function ContentLink({
  href,
  title,
  children,
}: {
  href?: string;
  title?: string;
  children?: ReactNode;
}) {
  const external = /^(?:https?:)?\/\//i.test(href?.trim() ?? "");
  return (
    <a
      href={href}
      title={title}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
