export function parseDJs(text) {
  const lines = text
    .split("\n")
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const result = {};
  let currentName = null;

  const dataPattern = /^(\d*)?\(?ゲスト(\d+)\s*フリー\s*(\d+)\)?$/;
  // キャッシャーのコピー結果に含まれる見出し行はDJ名ではないので読み飛ばす
  const skipPattern = /^(総数|外国人|M|W|Door|外国人Door|学生証Door|店ゲスト|店Free)\s*[:：]|IN\s*[:：]|OUT\s*[:：]|^\d{1,2}:\d{2}-\d{1,2}:\d{2}/;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]
      .replaceAll("（", "(")
      .replaceAll("）", ")")
      .replaceAll("　", " ") // 全角スペース→半角
      .trim();

    const match = line.match(dataPattern);
    if (match && currentName) {
      result[currentName].guest = parseInt(match[2]);
      result[currentName].free = parseInt(match[3]);
      continue;
    }
    if (skipPattern.test(line)) continue;

    // 名前行。次行がデータ行なら、末尾の合計数字（例: "AR 5"）は名前から外す
    let name = line;
    const next = (lines[i + 1] || "").replaceAll("（", "(").replaceAll("）", ")").replaceAll("　", " ").trim();
    if (dataPattern.test(next)) {
      name = name.replace(/\s+\d+$/, "").trim();
    }
    if (!name) continue;
    const safeName = name.replaceAll(".", "_");
    currentName = safeName;
    if (!result[currentName]) result[currentName] = { guest: 0, free: 0 };
  }

  return result;
}
