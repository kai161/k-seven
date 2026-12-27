// @ts-check
import { remember } from "./route-library.js";
import { dayTip, previewTrip } from "./journey-page.js";
import { journey } from "./journeys.js";
import { locale } from "./locale.js";
import { all } from "./spots.js";

import { attachPocket, download } from "./pocket.js";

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
  const picker = /** @type {HTMLSelectElement} */ (
    document.querySelector("#plan-route")
  );
  if (!picker) return bindFiles(lang, id, keys, record);
  const url = new URL(location.href);
  const selected = url.searchParams.get("route");
  if ([...picker.options].some((option) => option.value === selected))
    picker.value = selected;
  const input = /** @type {HTMLInputElement} */ (
    document.querySelector("#trip-start")
  );
  function show(changed) {
    const route = picker.value;
    const date = input.value;
    if (changed || selected === route)
      document.querySelector(".plan-preview").innerHTML = previewTrip(
        lang,
        route,
      );
    bindFiles(lang, route, [], record);
    if (changed) {
      input.value = date;
      input.dispatchEvent(new Event("input"));
      const current = new URL(location.href);
      current.searchParams.set("route", route);
      history.replaceState(history.state, "", current);
      record("route_selected", route);
    }
  }
  picker.onchange = () => show(true);
  show(false);
}
function bindFiles(lang, id, keys, record) {
  const offline = /** @type {HTMLButtonElement} */ (
    document.querySelector("[data-offline]")
  );
  if (!offline) return;
  const input = /** @type {HTMLInputElement} */ (
    document.querySelector("#trip-start")
  );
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
    days.push({ label, names, notes, ps });
  }
  let dates = [];
  if (input) {
    const { s, cities, solo } = journey(lang, id);
    const rows = document.querySelectorAll(
      ".journey-city section, .plan-preview li",
    );
    for (const { city, days: schedule } of cities) {
      for (const [i, stops] of schedule.entries()) {
        const row = rows[days.length];
        addDay(
          s[4 + city] +
            " · " +
            row.querySelector("small").firstChild.textContent,
          stops,
          dayTip(lang, solo, !i && city, stops),
        );
      }
    }
    const button = /** @type {HTMLButtonElement} */ (
      document.querySelector("[data-calendar]")
    );
    const format = new Intl.DateTimeFormat(lang, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    const range = document.querySelector(".trip-range");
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
      range.textContent = dates.length
        ? format.formatRange(
            new Date(dates[0]),
            new Date(dates[days.length - 1]),
          )
        : "";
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
      remember(id);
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
      record("calendar_export", id);
    };
  } else addDay("", keys);
  attachPocket(lang, offline, days, () => dates, record, id);
  offline.onclick = () => {
    const lines = days.map(({ label, notes }, i) =>
      [label, dates[i], notes].filter(Boolean).join("\n"),
    );
    download(
      "china-" + id.split("/").pop() + ".txt",
      "text/plain",
      "\uFEFF" +
        [
          input
            ? journey(lang, id).name
            : document.querySelector("h1").textContent,
          ...lines,
          "China Unfolds",
        ]
          .join("\n\n")
          .replaceAll("\n", "\r\n"),
    );
    record("offline_export", id);
  };
}
