import { journey } from "./journeys.js";
import { locale } from "./locale.js";
import { all } from "./spots.js";

function download(filename, type, text) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

// RFC 5545 counts octets, including the space on continuation lines.
function fold(line) {
  let result = "",
    length = 0;
  const encoder = new TextEncoder();
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += char;
    length += bytes;
  }
  return result;
}
const escapeText = (text) =>
  text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
function calendar(id, days, dates) {
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const date = (i) => dates[i].replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//China Unfolds//Trips//EN",
    ...days.flatMap(({ label, names, notes }, i) => [
      "BEGIN:VEVENT",
      "UID:" + id.split("/").pop() + "-" + date(0) + "-" + i + "@china-unfolds",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + date(i),
      "DTEND;VALUE=DATE:" + date(i + 1),
      "SUMMARY:" + escapeText(label + " · " + names.join(" / ")),
      "DESCRIPTION:" + escapeText(notes),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}

export function initTripFiles(lang, id, keys, record) {
  const offline = document.querySelector("[data-offline]");
  if (!offline) return;
  const input = document.querySelector("#trip-start");
  const { title } = locale(lang);
  const places = new Map(all.map((p) => [p[0], p]));
  const days = [];
  function addDay(label, stops, tip = "") {
    const ps = stops.map((key) => places.get(key));
    const names = ps.map(title);
    const notes =
      ps
        .map(
          (p, i) =>
            i +
            1 +
            ". " +
            names[i] +
            "\n请带我去这里 → " +
            p[2] +
            "（" +
            (p.city || p[4]) +
            "）",
        )
        .join("\n\n") + (tip ? "\n\n" + tip : "");
    days.push({ label, names, notes });
  }
  let dates = [];
  if (input) {
    const { s, cities } = journey(lang, id);
    const rows = document.querySelectorAll(".journey-city section");
    for (const { city, days: schedule } of cities) {
      for (const stops of schedule) {
        const row = rows[days.length];
        addDay(
          s[4 + city] + " · " + row.querySelector("small").firstChild.data,
          stops,
          row.querySelector("p").textContent,
        );
      }
    }
    const button = document.querySelector("[data-calendar]");
    const format = new Intl.DateTimeFormat(lang, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    const storageKey = "unfolds-start-" + id;
    function update() {
      const start = input.valueAsNumber;
      dates =
        input.validity.valid && Number.isFinite(start)
          ? Array.from({ length: days.length + 1 }, (_, i) =>
              new Date(start + i * 86400000).toISOString().slice(0, 10),
            )
          : [];
      button.disabled = !dates.length;
      rows.forEach((row, i) => {
        const time = row.querySelector("time");
        time.textContent = dates.length
          ? " · " + format.format(new Date(dates[i]))
          : "";
        if (dates.length) time.dateTime = dates[i];
        else time.removeAttribute("datetime");
      });
    }
    try {
      input.value = sessionStorage.getItem(storageKey) || "";
    } catch {}
    update();
    input.oninput = () => {
      update();
      try {
        sessionStorage.setItem(storageKey, dates[0] || "");
      } catch {}
    };
    button.onclick = () => {
      download(
        id.split("/").pop() + ".ics",
        "text/calendar",
        calendar(id, days, dates),
      );
      record("calendar_export");
    };
  } else addDay("", keys);
  offline.onclick = () => {
    const lines = days.map(({ label, notes }, i) =>
      [label, dates[i], notes].filter(Boolean).join("\n"),
    );
    download(
      "china-" + id.split("/").pop() + ".txt",
      "text/plain",
      "\uFEFF" +
        [document.querySelector("h1").textContent, ...lines, "China Unfolds"]
          .join("\n\n")
          .replaceAll("\n", "\r\n"),
    );
    record("offline_export");
  };
}
