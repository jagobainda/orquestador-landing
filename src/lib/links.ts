export const linkTo = (href: string) =>
    /^https?:\/\//.test(href) ? { href, target: "_blank", rel: "noopener" } : { href };
