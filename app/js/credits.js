console.log("UBM Credits loaded");

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("home-bt-credits");

    if (!button) return;

    let pages = [];
    let currentPage = 0;
    let popup = null;
    let content = null;
    let isAnimating = false;

    const MAX_IMG_HEIGHT = 380;
    const MIN_IMG_HEIGHT = 120;

    const THEMES = {
        dark: {
            overlay: "rgba(18,18,18,.94)",
            window: "#1e1e20",
            border: "rgba(255,255,255,.12)",
            text: "#ffffff",
            button: "rgba(255,255,255,.1)",
            buttonText: "rgba(255,255,255,.85)",
            line: "rgba(255,255,255,.15)",
            tile: "rgba(255,255,255,.04)",
            shadow: "0 25px 80px rgba(0,0,0,.5)"
        },
        light: {
            overlay: "rgba(250,250,250,.94)",
            window: "#ffffff",
            border: "rgba(0,0,0,.1)",
            text: "#1c1c1e",
            button: "rgba(0,0,0,.06)",
            buttonText: "rgba(0,0,0,.75)",
            line: "rgba(0,0,0,.12)",
            tile: "rgba(0,0,0,.04)",
            shadow: "0 25px 80px rgba(0,0,0,.18)"
        }
    };

    function applyTheme() {
        const t = document.body.classList.contains("darkmode") ? THEMES.dark : THEMES.light;

        popup.style.setProperty("--cr-overlay", t.overlay);
        popup.style.setProperty("--cr-window", t.window);
        popup.style.setProperty("--cr-border", t.border);
        popup.style.setProperty("--cr-text", t.text);
        popup.style.setProperty("--cr-button", t.button);
        popup.style.setProperty("--cr-button-text", t.buttonText);
        popup.style.setProperty("--cr-line", t.line);
        popup.style.setProperty("--cr-tile", t.tile);
        popup.style.setProperty("--cr-shadow", t.shadow);
    }

    async function fetchCreditsFile(url) {
        const response = await fetch(url, { cache: "no-store" });

        if (!response.ok) return null;

        const xml = new DOMParser().parseFromString(
            await response.text(),
            "application/xml"
        );

        if (xml.querySelector("parsererror")) return null;

        return {
            order: xml.documentElement.getAttribute("order") || "",
            showCredits: xml.documentElement.getAttribute("showCredits") !== "false",
            showModInfo: xml.documentElement.getAttribute("showModInfo") !== "false",
            list: [...xml.querySelectorAll("page")].map(page => ({
                title: page.getAttribute("title") || "",
                text: page.getAttribute("text") || "",
                image: page.getAttribute("image") || "",
                noImage: page.getAttribute("noImage") === "true"
            }))
        };
    }

    async function loadCredits() {
        if (pages.length) return;

        const main = await fetchCreditsFile("mod-credits/credits.xml");

        if (!main) {
            throw new Error("Failed to load credits.xml");
        }

        const info = await fetchCreditsFile("mod-credits/modinfo.xml")
            .catch(() => null);

        const groups = {
            credits: main.showCredits ? main.list.slice(0, 1) : [],
            modinfo: info && main.showModInfo ? info.list : []
        };

        const order = (main.order || "credits,modinfo")
            .split(",")
            .map(key => key.trim())
            .filter(key => key in groups);

        for (const key of Object.keys(groups)) {
            if (!order.includes(key)) order.push(key);
        }

        // Page 1 of each tab is customizable and follows the chosen order.
        // Every other credits page is fixed and always shows.
        const fixed = main.list.slice(1);
        pages = [...order.flatMap(key => groups[key]), ...fixed];

        if (!pages.length) {
            throw new Error("No credit pages found");
        }
    }

    function formatText(text) {
        return text
            .replace(/\(!line\)/g, "<br>")
            .replace(
                /\(!hr\)/g,
                '<hr style="border:0;border-top:1px solid var(--cr-line);margin:24px 0">'
            )
            .replace(/\(!bold\/(.*?)\)/g, "<b>$1</b>")
            .replace(/\(!italic\/(.*?)\)/g, "<i>$1</i>")
            .replace(
                /(https?:\/\/[^\s<]+)/g,
                '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#f28c28;text-decoration:none;font-weight:600;">$1</a>'
            );
    }

    function getPageWidth(page) {
        return page.noImage || !page.image ? 360 : 600;
    }

    function createPopup() {
        popup = document.createElement("div");

        popup.style.cssText = `
            position:fixed;
            inset:0;
            z-index:99999;
            display:flex;
            align-items:center;
            justify-content:center;
            background:var(--cr-overlay, rgba(18,18,18,.94));
            opacity:0;
            pointer-events:none;
            transition:opacity .35s cubic-bezier(.22,1,.36,1);
        `;

        popup.innerHTML = `
    <div id="credits-window" style="
        position:relative;
        width:360px;
        max-width:90vw;
        padding:42px;
        box-sizing:border-box;
        background:var(--cr-window, #1e1e20);
        color:var(--cr-text, #ffffff);
        text-align:center;
        border:1px solid var(--cr-border, rgba(255,255,255,.12));
        border-radius:18px;
        box-shadow:var(--cr-shadow, 0 25px 80px rgba(0,0,0,.5));
        transform-origin:center;
        transform:scale(.96) translateY(10px);
        opacity:0;
        transition:
            transform .45s cubic-bezier(.22,1,.36,1),
            opacity .35s cubic-bezier(.22,1,.36,1),
            width .5s cubic-bezier(.22,1,.36,1),
            height .5s cubic-bezier(.22,1,.36,1);
        overflow:hidden;
        will-change:width,height,transform;
    ">
                <button id="credits-close" style="
                    position:absolute;
                    top:14px;
                    right:14px;
                    width:28px;
                    height:28px;
                    padding:0;
                    border:0;
                    border-radius:50%;
                    background:var(--cr-button, rgba(255,255,255,.1));
                    color:var(--cr-button-text, rgba(255,255,255,.85));
                    font-size:20px;
                    line-height:28px;
                    cursor:pointer;
                ">×</button>

                <div id="credits-viewport" style="
                    overflow:hidden;
                    width:100%;
                ">
                    <div id="credits-content" style="
                        width:100%;
                        will-change:transform,opacity;
                    ">
                        <div id="credits-image"></div>

                        <h1 id="credits-title" style="
                            margin:0 0 20px;
                        "></h1>

                        <div id="credits-text" style="
                            line-height:1.6;
                            font-size:15px;
                            overflow-wrap:anywhere;
                        "></div>
                    </div>
                </div>

                <div style="
                    margin-top:32px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    gap:18px;
                ">
                    <button id="credits-prev" style="
                        width:36px;
                        height:36px;
                        padding:0;
                        border:0;
                        border-radius:50%;
                        background:var(--cr-button, rgba(255,255,255,.1));
                        color:var(--cr-text, #ffffff);
                        font-size:25px;
                        line-height:36px;
                        cursor:pointer;
                    ">‹</button>

                    <span id="credits-page" style="
                        min-width:55px;
                        opacity:.65;
                        font-size:13px;
                    "></span>

                    <button id="credits-next" style="
                        width:36px;
                        height:36px;
                        padding:0;
                        border:0;
                        border-radius:50%;
                        background:var(--cr-button, rgba(255,255,255,.1));
                        color:var(--cr-text, #ffffff);
                        font-size:25px;
                        line-height:36px;
                        cursor:pointer;
                    ">›</button>
                </div>
            </div>
        `;

        document.body.appendChild(popup);

        content = popup.querySelector("#credits-content");

        popup.querySelector("#credits-close").addEventListener("click", close);

        popup.querySelector("#credits-prev").addEventListener("click", () => {
            changePage(-1);
        });

        popup.querySelector("#credits-next").addEventListener("click", () => {
            changePage(1);
        });
    }

    function updatePage() {
        const page = pages[currentPage];
        const win = popup.querySelector("#credits-window");

        win.style.width = `${getPageWidth(page)}px`;

        popup.querySelector("#credits-title").textContent = page.title;

        popup.querySelector("#credits-text").innerHTML =
            formatText(page.text);

        popup.querySelector("#credits-page").textContent =
            `${currentPage + 1} / ${pages.length}`;

        popup.querySelector("#credits-prev").disabled =
            currentPage === 0;

        popup.querySelector("#credits-next").disabled =
            currentPage === pages.length - 1;

        const image = popup.querySelector("#credits-image");

        image.innerHTML = "";

        if (!page.noImage && page.image) {
            const wrapper = document.createElement("div");

            wrapper.style.cssText = `
                position:relative;
                width:100%;
                height:${MIN_IMG_HEIGHT}px;
                margin:0 auto 22px;
                border-radius:14px;
                overflow:hidden;
                background:var(--cr-tile, rgba(255,255,255,.04));
                box-shadow:0 12px 30px rgba(0,0,0,.2);
                display:flex;
                align-items:center;
                justify-content:center;
                transition:height .3s cubic-bezier(.22,1,.36,1);
            `;

            const img = document.createElement("img");

            img.style.cssText = `
                display:block;
                width:100%;
                height:100%;
                object-fit:contain;
            `;

            img.addEventListener("load", () => {
                const ratio = img.naturalWidth / img.naturalHeight;
                if (!ratio) return;

                const maxWidth = image.clientWidth || image.offsetWidth || wrapper.clientWidth || 514;

                let w = maxWidth;
                let h = w / ratio;

                if (h > MAX_IMG_HEIGHT) {
                    h = MAX_IMG_HEIGHT;
                    w = h * ratio;
                } else if (h < MIN_IMG_HEIGHT) {
                    h = MIN_IMG_HEIGHT;
                    w = Math.min(h * ratio, maxWidth);
                }

                wrapper.style.width = `${w}px`;
                wrapper.style.height = `${h}px`;
            });

            img.addEventListener("error", () => {
                wrapper.style.display = "none";
            });

            img.src = page.image + (page.image.includes("?") ? "&" : "?") + "t=" + Date.now();

            wrapper.appendChild(img);
            image.appendChild(wrapper);
        }
    }

    function changePage(direction) {
        if (isAnimating || !pages.length) return;

        const nextPage = currentPage + direction;

        if (nextPage < 0 || nextPage >= pages.length) return;

        isAnimating = true;

        const win = popup.querySelector("#credits-window");

        const oldWidth = win.offsetWidth;
        const oldHeight = win.offsetHeight;
        const newWidth = getPageWidth(pages[nextPage]);

        win.style.transition =
            "width .5s cubic-bezier(.22,1,.36,1), height .5s cubic-bezier(.22,1,.36,1), transform .18s cubic-bezier(.4,0,.2,1)";
        win.style.transform = "scaleX(1.08) scaleY(.92)";

        content.style.transition =
            "transform .18s cubic-bezier(.4,0,.2,1), opacity .2s ease";

        content.style.transform =
            "scaleX(1.08) scaleY(.92)";

        setTimeout(() => {
            win.style.transition =
                "width .5s cubic-bezier(.22,1,.36,1), height .5s cubic-bezier(.22,1,.36,1), transform .3s cubic-bezier(.4,0,.2,1)";
            win.style.transform = "scaleX(.92) scaleY(1.08)";

            content.style.transition =
                "transform .3s cubic-bezier(.4,0,.2,1), opacity .25s ease";

            content.style.transform =
                direction > 0
                    ? "scaleX(.92) scaleY(1.08) translateX(-60px)"
                    : "scaleX(.92) scaleY(1.08) translateX(60px)";

            content.style.opacity = "0";

            setTimeout(() => {
                currentPage = nextPage;

                updatePage();

                win.style.transition = "none";
                win.style.width = `${oldWidth}px`;
                win.style.height = `${oldHeight}px`;
                win.style.transform = "scaleX(.92) scaleY(1.08)";

                void win.offsetWidth;

                content.style.transition = "none";

                content.style.transform =
                    direction > 0
                        ? "scaleX(.92) scaleY(1.08) translateX(60px)"
                        : "scaleX(.92) scaleY(1.08) translateX(-60px)";

                content.style.opacity = "0";

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        win.style.transition =
                            "width .55s cubic-bezier(.34,1.56,.64,1), height .55s cubic-bezier(.34,1.56,.64,1), transform .55s cubic-bezier(.34,1.56,.64,1)";

                        win.style.width = `${newWidth}px`;
                        win.style.height = "auto";
                        win.style.transform = "scaleX(1) scaleY(1)";

                        content.style.transition =
                            "transform .55s cubic-bezier(.34,1.56,.64,1), opacity .32s ease";

                        content.style.transform =
                            "scaleX(1) scaleY(1) translateX(0)";

                        content.style.opacity = "1";

                        setTimeout(() => {
                            win.style.height = "";
                            isAnimating = false;
                        }, 550);
                    });
                });
            }, 300);
        }, 180);
    }

    function open() {
        applyTheme();

        popup.style.pointerEvents = "auto";
        popup.style.opacity = "1";

        const win = popup.querySelector("#credits-window");

        requestAnimationFrame(() => {
            win.style.transform = "scale(1) translateY(0)";
            win.style.opacity = "1";
        });
    }

    function close() {
        if (!popup) return;

        const win = popup.querySelector("#credits-window");

        win.style.transform = "scale(.96) translateY(10px)";
        win.style.opacity = "0";

        popup.style.opacity = "0";
        popup.style.pointerEvents = "none";
    }

    button.addEventListener("click", async () => {
        try {
            await loadCredits();

            if (!popup) {
                createPopup();
            }

            currentPage = 0;

            updatePage();

            content.style.transition = "none";
            content.style.transform = "translateX(0)";
            content.style.opacity = "1";

            open();
        } catch (error) {
            console.error("Credits error:", error);
        }
    });

    document.addEventListener("keydown", event => {
        if (!popup || popup.style.pointerEvents !== "auto") return;

        if (event.key === "Escape") {
            close();
        }

        if (event.key === "ArrowRight") {
            changePage(1);
        }

        if (event.key === "ArrowLeft") {
            changePage(-1);
        }
    });
});
