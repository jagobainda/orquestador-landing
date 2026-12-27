import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const link = z.object({ label: z.string(), href: z.string() });

const pages = defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/pages" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        heading: z.string(),
        lead: z.string(),
        actions: z.array(link),
        illustration: z.string(),
        ogImageAlt: z.string().optional(),
        noindex: z.boolean().default(false),
    }),
});

const note = z.object({
    text: z.string(),
    x: z.number(),
    y: z.number(),
    start: z.number(),
    kind: z.enum(["note", "name", "review"]).default("note"),
});

const landing = defineCollection({
    loader: glob({ pattern: "*.json", base: "./src/content/landing" }),
    schema: z.object({
        author: link,
        requirements: z.string(),
        guide: link,
        stagesLegend: z.string(),
        summary: z.string(),
        stages: z.array(z.object({ name: z.string(), text: z.string(), illustration: z.string() })),
        notes: z.object({ wide: z.array(note), mid: z.array(note), tall: z.array(note) }),
    }),
});

export const collections = { pages, landing };
