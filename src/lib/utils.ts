/**
 * Simple utility to conditionally join classNames together.
 * Avoids the need for external clsx/tailwind-merge dependencies.
 */
export function cn(...inputs: (string | undefined | null | boolean | { [key: string]: boolean })[]) {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;

    if (typeof input === "string") {
      classes.push(input);
    } else if (Array.isArray(input)) {
      // If it happens to be an array, skip/flatten
    } else if (typeof input === "object") {
      for (const [key, value] of Object.entries(input)) {
        if (value) {
          classes.push(key);
        }
      }
    }
  }

  return classes.join(" ");
}

/**
 * Downloads a list of objects as a CSV file in the browser.
 */
export function exportToCSV(filename: string, rows: any[]) {
  if (!rows || !rows.length) return;

  const separator = ",";
  // Filter out any object properties we don't want in the CSV export (like database IDs, user_id)
  const excludeKeys = ["id", "user_id"];
  const keys = Object.keys(rows[0]).filter(k => !excludeKeys.includes(k));
  
  // Format headers
  const headers = keys.map(k => k.replace(/_/g, " ").toUpperCase()).join(separator);
  
  // Format rows
  const csvContent =
    headers +
    "\n" +
    rows
      .map((row: any) => {
        return keys
          .map((k) => {
            let cell = row[k] === null || row[k] === undefined ? "" : row[k];
            // Format booleans
            if (typeof cell === "boolean") {
              cell = cell ? "YES" : "NO";
            }
            // Escape quotes and wrap cell in quotes if it contains commas/newlines
            let cellStr = cell.toString().replace(/"/g, '""');
            if (cellStr.search(/("|,|\n)/g) >= 0) {
              cellStr = `"${cellStr}"`;
            }
            return cellStr;
          })
          .join(separator);
      })
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
