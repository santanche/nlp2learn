window.Lab = window.Lab || {};
Lab.words = ["north", "south", "east", "west", "northeast", "northwest", "southeast", "southwest"];
Lab.symbols = ["|", "^", "v", "-", ">", "<", "/", "\\"];
Lab.symbolTargets = ["|^", "|v", "->", "<-", "/^", "^\\", "\\v", "v/"];
Lab.imagePatterns = [
  ["***", "_*_", "___"], ["___", "_*_", "***"], ["__*", "_**", "__*"], ["*__", "**_", "*__"],
  ["_**", "_**", "___"], ["**_", "**_", "___"], ["___", "_**", "_**"], ["___", "**_", "**_"]
];
Lab.imageTargets = Lab.imagePatterns.map(rows => rows.join("").split("").map(pixel => +(pixel === "*")));
// Vocabulary (positions in Lab.words) of each training set; it defines how many inputs a network has.
Lab.trainingSets = { all: Lab.words.map((_, index) => index), cardinal: [0, 1, 2, 3] };
