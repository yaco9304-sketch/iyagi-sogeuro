const scripts = /<script\b([^>]*)>[\s\S]*?<\/script>/gi;
const isModule = (attributes) => /\btype\s*=\s*["']module["']/.test(attributes);
export function moduleScriptSources(html) {
  return [...html.matchAll(scripts)]
    .filter((match) => isModule(match[1]))
    .map((match) => {
      const src = /\bsrc\s*=\s*(["'])([^"']+)\1/.exec(match[1])?.[2];
      if (!src) throw Error("모듈 시작 코드는 외부 파일로 지정해 주세요.");
      return src;
    });
}
export function stripModuleScripts(html) {
  return html.replace(scripts, (tag, attributes) =>
    isModule(attributes) ? "" : tag,
  );
}
