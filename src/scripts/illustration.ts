import { introAt, LAST_STAGE, rest, springStep, type Motion } from "../lib/motion";

type Render = (position: number) => void;

const MAX_FRAME_SECONDS = 0.1;
const MAX_IMAGE_WAIT = 1000;

const numbers = (value = "") => value.split(" ").map(Number);

function overRange(start: number, end: number, apply: (progress: number) => void): Render {
    let current = 1;
    return position => {
        const progress = Math.min(1, Math.max(0, (position - start) / (end - start)));
        if (progress === current) return;
        current = progress;
        apply(progress);
    };
}

function prepareStroke(path: SVGPathElement) {
    const [start, end, length] = numbers(path.dataset.draw);
    return overRange(start, end, progress => {
        const drawing = progress > 0 && progress < 1;
        path.style.visibility = progress ? "" : "hidden";
        path.style.strokeDasharray = drawing ? `${length}` : "";
        path.style.strokeDashoffset = drawing ? `${length * (1 - progress)}` : "";
    });
}

function prepareFade(element: HTMLElement | SVGElement) {
    const [start, end] = numbers(element.dataset.fade);
    return overRange(start, end, progress => {
        element.style.opacity = progress === 1 ? "" : `${progress}`;
    });
}

function prepareTravel(group: SVGGElement) {
    const [start, end, offset] = numbers(group.dataset.travel);
    const steam = group.querySelector("[data-steam]")!;
    return overRange(start, end, progress => {
        group.setAttribute("transform", `translate(${offset * (1 - progress)} 0)`);
        steam.setAttribute("opacity", `${4 * progress * (1 - progress)}`);
    });
}

function prepareScene(root: HTMLElement) {
    const renders = [
        ...[...root.querySelectorAll<SVGPathElement>("[data-draw]")].map(prepareStroke),
        ...[...root.querySelectorAll<HTMLElement | SVGElement>("[data-fade]")].map(prepareFade),
        ...[...root.querySelectorAll<SVGGElement>("[data-travel]")].map(prepareTravel),
    ];
    return { root, render: (position: number) => renders.forEach(render => render(position)) };
}

function prepareKnots(inputs: HTMLInputElement[]): Render {
    let reached = inputs.length;
    return position => {
        const count = Math.floor(position + 0.01);
        if (count === reached) return;
        reached = count;
        inputs.forEach((input, i) => input.parentElement!.toggleAttribute("data-reached", i < count));
    };
}

export function animateIllustration(illustration: HTMLElement, stages: HTMLFieldSetElement) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = [...illustration.querySelectorAll<HTMLElement>("[data-scene]")].map(prepareScene);
    const inputs = [...stages.querySelectorAll("input")];
    const renderKnots = prepareKnots(inputs);
    const visibleScene = () => scenes.find(({ root }) => root.offsetParent) ?? scenes[0];

    let scene = visibleScene();
    let motion: Motion = rest(LAST_STAGE);
    let target = LAST_STAGE;
    let introSeconds: number | null = null;
    let frame = 0;
    let lastFrame = 0;

    const render = () => {
        scene.render(motion.position);
        renderKnots(motion.position);
    };

    const settle = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        introSeconds = null;
        motion = rest(target);
        render();
    };

    const tick = (now: number) => {
        const seconds = Math.min(Math.max(0, now - lastFrame) / 1000, MAX_FRAME_SECONDS);
        lastFrame = now;
        if (introSeconds === null) motion = springStep(motion, target, seconds);
        else {
            introSeconds += seconds;
            motion = introAt(introSeconds);
        }
        if (motion.velocity === 0 && motion.position === target) return settle();
        render();
        frame = requestAnimationFrame(tick);
    };

    const start = () => {
        if (frame) return;
        lastFrame = performance.now();
        frame = requestAnimationFrame(tick);
    };

    const playIntro = async () => {
        introSeconds = 0;
        motion = rest(0);
        render();
        const images = [...scene.root.querySelectorAll("img")].map(image => image.decode());
        await Promise.race([Promise.allSettled(images), new Promise(done => setTimeout(done, MAX_IMAGE_WAIT))]);
        if (introSeconds === 0) start();
    };

    stages.addEventListener("change", ({ target: input }) => {
        if (!(input instanceof HTMLInputElement)) return;
        introSeconds = null;
        target = Number(input.value);
        illustration.setAttribute("aria-label", input.dataset.illustration!);
        if (reducedMotion.matches) settle();
        else start();
    });
    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) settle();
    });
    window.addEventListener("resize", () => {
        scene = visibleScene();
        render();
    });

    const { dataset } = document.documentElement;
    if ("intro" in dataset && !reducedMotion.matches) playIntro();
    delete dataset.intro;
    for (const input of inputs) input.disabled = false;
}
