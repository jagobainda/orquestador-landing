import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";
import { SITE_URL } from "./src/lib/seo.ts";

const font = (name, cssVariable, weights, styles, fallbacks) => ({
    provider: fontProviders.fontsource(),
    name,
    cssVariable,
    weights,
    styles,
    subsets: ["latin"],
    fallbacks,
});

export default defineConfig({
    site: SITE_URL,
    output: "static",
    adapter: node({
        mode: "standalone",
    }),
    integrations: [
        sitemap({
            filter: page => !page.endsWith("/404/"),
        }),
    ],
    fonts: [
        font("Cormorant Garamond", "--font-cormorant", [300, 400], ["normal", "italic"], ["serif"]),
        font("Inter", "--font-inter", [400], ["normal"], ["sans-serif"]),
        font("IBM Plex Mono", "--font-plex", [400], ["normal"], ["monospace"]),
        font("Architects Daughter", "--font-architects", [400], ["normal"], ["cursive"]),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
});
