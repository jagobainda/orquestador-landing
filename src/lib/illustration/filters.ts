const displaced = (id: string, region: string, turbulence: string, scale: number, blur: number, grain = "") =>
    `<filter id="${id}" ${region}><feTurbulence type="fractalNoise" ${turbulence} result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="shape"/><feGaussianBlur in="shape" stdDeviation="${blur}" result="soft"/>${grain}</filter>`;

const pigment =
    '<feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="8" result="grain"/><feColorMatrix in="grain" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -0.25" result="mask"/><feComposite in="soft" in2="mask" operator="in"/>';

export const washFilters = (unit: number) =>
    displaced(
        "wash",
        'x="-20%" y="-20%" width="140%" height="140%"',
        'baseFrequency="0.03" numOctaves="4" seed="3"',
        18 * unit,
        1.3,
        pigment,
    ) +
    displaced(
        "wash-fine",
        'x="-20%" y="-20%" width="140%" height="140%"',
        'baseFrequency="0.08" numOctaves="2" seed="4"',
        4,
        0.8,
    ) +
    displaced(
        "wash-far",
        'x="-10%" y="-20%" width="120%" height="140%"',
        'baseFrequency="0.012" numOctaves="4" seed="5"',
        34,
        3,
    ) +
    '<filter id="haze"><feGaussianBlur stdDeviation="0.8"/></filter>';
