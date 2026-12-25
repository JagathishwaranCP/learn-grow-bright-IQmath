import type { CodingLanguage } from "@/lib/lms-store";

export function starterFor(language: CodingLanguage) {
  if (language === "python") {
    return `# Write your solution inside the function below.\n# Do not use input() or print().\n# Return the result instead.\n\ndef solve(x):\n    return x\n`;
  }
  if (language === "javascript") {
    return `// Write your solution inside the function below.\n// Return the result instead of printing.\n\nfunction solve(x) {\n  return x;\n}\n`;
  }
  if (language === "java") {
    return `import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    Scanner scanner = new Scanner(System.in);\n    String line = scanner.hasNextLine() ? scanner.nextLine() : "";\n    System.out.println(line);\n  }\n}\n`;
  }
  return `#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n  string line;\n  getline(cin, line);\n  cout << line << endl;\n  return 0;\n}\n`;
}

export function monacoLanguage(language: CodingLanguage) {
  return language === "cpp" ? "cpp" : language;
}
