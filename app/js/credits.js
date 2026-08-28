console.log("UBM Credits loaded");

document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("home-bt-credits");

    if (!button) return;

    let pages = [];
    let currentPage = 0;
    let popup;

    // Load credits.xml once
    async function loadCredits() {
        if (pages.length) return;

        const response = await fetch("mod-credits/credits.xml");
        const xmlText = await response.text();

        const xml = new DOMParser().parseFromString(
            xmlText,
            "application/xml"
        );

        const error = xml.querySelector("parsererror");

        if (error) {
            throw new Error("Invalid credits.xml");
        }

        pages = [...xml.querySelectorAll("page")].map(page => ({
            title: page.getAttribute("title") || "",
            text: page.getAttribute("text") || "",
            image: page.getAttribute("image") || "",
            noImage: page.getAttribute("noImage") === "true"
        }));
    }

    // Convert your XML text tags
    function formatText(text) {
        return text
            .replace(/\(!line\)/g, "<br>")
            .replace(/\(!hr\)/g, "<hr>")
            .replace(/\(!bold\/(.*?)\)/g, "<b>$1</b>")
            .replace(/\(!italic\/(.*?)\)/g, "<i>$1</i>");
    }

    // Create popup once
    function createPopup() {
        popup = document.createElement("div");

        popup.style.cssText = `
            position: absolute;
            inset: 0;
            z-index: 9999;
            display: none;
            align-items: center;
            justify-content: center;
            background: rgba(0,0,0,.75);
        `;

        popup.innerHTML = `
            <div style="
                position:relative;
                width:600px;
                max-width:90%;
                min-height:350px;
                padding:40px;
                box-sizing:border-box;
                background:#181818;
                color:white;
                text-align:center;
            ">
                <button id="credits-close"
                    style="position:absolute;top:10px;right:10px">
                    ×
                </button>

                <div id="credits-image"></div>

                <h1 id="credits-title"></h1>

                <div id="credits-text"></div>

                <div style="margin-top:30px">
                    <button id="credits-prev">‹</button>

                    <span id="credits-page"></span>

                    <button id="credits-next">›</button>
                </div>
            </div>
        `;

        document.body.appendChild(popup);

        popup.querySelector("#credits-close").onclick = close;

        popup.querySelector("#credits-prev").onclick = () => {
            if (currentPage > 0) {
                currentPage--;
                render();
            }
        };

        popup.querySelector("#credits-next").onclick = () => {
            if (currentPage < pages.length - 1) {
                currentPage++;
                render();
            }
        };
    }

    // Show current page
    function render() {
        const page = pages[currentPage];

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
            image.innerHTML = `<img src="${page.image}">`;
        }
    }

    function close() {
        popup.style.display = "none";
    }

    // Open credits
    button.addEventListener("click", async () => {
        try {
            await loadCredits();

            if (!popup) createPopup();

            currentPage = 0;
            render();

            popup.style.display = "flex";

        } catch (error) {
            console.error("Credits error:", error);
        }
    });

    // Escape closes popup
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && popup) {
            close();
        }
    });
});
