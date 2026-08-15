const fs = require("fs");
const vm = require("vm");

const input = "index.min.js";
const output = "index.custom.js";

const code = fs.readFileSync(input, "utf8");

// Extract lookup table.
const match = code.match(/var a = (\[[\s\S]*?\]);/);

if (!match) {
  throw new Error("Could not find lookup table.");
}

const a = vm.runInNewContext(match[1]);

// Apply the obfuscator's rotation.
for (let i = 0; i < 0x1c4; i++) {
  a.push(a.shift());
}

// Decode b("\x30\x78...") AND b("0x...")
let decoded = code.replace(
  /b\(\s*["']((?:\\x[0-9a-fA-F]{2})+|0x[0-9a-fA-F]+)["']\s*\)/g,
  (_, value) => {
    let hexString = value;

    // Convert \x30\x78... → 0x...
    if (hexString.startsWith("\\x")) {
      hexString = hexString.replace(
        /\\x([0-9a-fA-F]{2})/g,
        (_, hex) => String.fromCharCode(parseInt(hex, 16)),
      );
    }

    if (!/^0x[0-9a-fA-F]+$/.test(hexString)) {
      throw new Error(`Invalid lookup: ${hexString}`);
    }

    const index = parseInt(hexString, 16);

    if (a[index] === undefined) {
      throw new Error(`Missing lookup value: ${hexString}`);
    }

    return JSON.stringify(a[index]);
  },
);

// Decode ordinary \xNN strings safely.
decoded = decoded.replace(
  /(["'])((?:\\.|(?!\1)[\s\S])*)\1/g,
  (full, quote, contents) => {
    if (!contents.includes("\\x")) {
      return full;
    }

    try {
      const value = vm.runInNewContext(quote + contents + quote);
      return JSON.stringify(value);
    } catch {
      return full;
    }
  },
);

fs.writeFileSync(output, decoded);

console.log(`Custom file written to ${output}`);
