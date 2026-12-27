export const SITE_URL = "https://orquestador.jagoba.dev";
const REPO_URL = "https://github.com/jagobainda/orquestador";

export function serializeJsonLd(data: object) {
    return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function softwareSchema(description: string) {
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Orquestador",
        description,
        url: SITE_URL,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Windows 10, Windows 11",
        downloadUrl: `${REPO_URL}/releases/latest`,
        sameAs: REPO_URL,
        author: { "@type": "Person", name: "jagobainda", url: "https://jagoba.dev" },
    };
}
