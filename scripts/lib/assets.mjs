import fs from "node:fs";
import path from "node:path";

/** Structural and security checks for repository-hosted SVGs. */
export function assertSelfContainedSvg(name, content) {
  if (!content.startsWith("<svg ")) throw new Error(`${name}: missing SVG root`);
  if (!content.includes("</svg>")) throw new Error(`${name}: truncated SVG`);
  if (!content.includes('role="img"')) throw new Error(`${name}: missing image role`);
  if (!content.includes('<title id="title">') || !content.includes('<desc id="desc">')) {
    throw new Error(`${name}: missing accessible title/description`);
  }

  const withoutXmlns = content.replace('xmlns="http://www.w3.org/2000/svg"', "");
  const forbidden = [
    "<script",
    "javascript:",
    "https://",
    "http://",
    "NaN",
    "undefined",
    "<foreignObject",
    "<image",
    "xlink:href",
    " href=",
    "url(http",
  ];
  for (const token of forbidden) {
    if (withoutXmlns.includes(token)) {
      throw new Error(`${name}: contains forbidden token ${token}`);
    }
  }
  if (/\son[a-z]+\s*=/i.test(withoutXmlns)) {
    throw new Error(`${name}: contains an inline event handler`);
  }
  if (/@import|url\(\s*['"]?https?:/i.test(withoutXmlns)) {
    throw new Error(`${name}: contains a remote CSS resource`);
  }
}

/** Write a set of files via temp paths so a failure never leaves partial SVGs. */
export function writeAssetsAtomically(directory, files) {
  fs.mkdirSync(directory, { recursive: true });
  const staged = [];
  try {
    for (const [name, content] of Object.entries(files)) {
      const finalPath = path.join(directory, name);
      const tmpPath = path.join(directory, `.${name}.${process.pid}.tmp`);
      fs.writeFileSync(tmpPath, content, "utf8");
      staged.push({ tmpPath, finalPath });
    }
    for (const { tmpPath, finalPath } of staged) {
      fs.renameSync(tmpPath, finalPath);
    }
  } finally {
    for (const { tmpPath } of staged) {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    }
  }
}
