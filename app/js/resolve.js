const fs = require("fs");

let code = fs.readFileSync("readable.pretty.js", "utf8");

// Get string array
const match = code.match(/var a = (\[[\s\S]*?\]);/);

if (!match) {
    throw new Error("String array not found");
}

let a = eval(match[1]);

// Same rotation as original: })(a,102)
for (let i = 0; i < 102; i++) {
    a.push(a.shift());
}

// Replace b("0x123")
code = code.replace(/b\("0x([0-9a-f]+)"\)/g, (full, hex) => {
    const index = parseInt(hex, 16);

    if (a[index] !== undefined) {
        return JSON.stringify(a[index]);
    }

    return full;
});

fs.writeFileSync("resolved.js", code);

console.log("done:", a.length, "strings");
