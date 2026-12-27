export const SITE_URL = "https://orquestador.jagoba.dev";

export function serializeJsonLd(data: object) {
    return JSON.stringify(data).replaceAll("<", "\\u003c");
}
