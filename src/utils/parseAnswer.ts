import type { ParsedAnswer, InfoPage } from "../types/feedback";

export function parseAnswer(rawAnswer: string): ParsedAnswer {
  const result: ParsedAnswer = {};

  // ── FORMAT 2 (new): contains "נראה שפנייתך בנושא:" anywhere ───────────────
  if (rawAnswer.includes("נראה שפנייתך בנושא:")) {
    // Main topic: line immediately following the header line
    const topicMatch = rawAnswer.match(/נראה שפנייתך בנושא:\s*\n+([^\n]+)/);
    if (topicMatch) {
      result.mainTopic = topicMatch[1].trim();
    }

    // Info pages: ?? [title](url) links under the "רגע לפני הפנייה" section
    const infoSection = rawAnswer.match(
      /מומלץ לעיין בעמודים הבאים[^\n]*\n+([\s\S]*?)(?=\nנושאים נוספים|\nלא מצאתי תשובה|$)/
    );
    if (infoSection) {
      const section = infoSection[1];
      const infoPages: InfoPage[] = [];
      // Match ?? or 📚 or any emoji prefix before [title](url)
      const mdRegex = /(?:\?\?|📚|🔗|📄|ℹ️)?\s*\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
      let m: RegExpExecArray | null;
      while ((m = mdRegex.exec(section)) !== null) {
        infoPages.push({ title: m[1].trim(), url: m[2].trim() });
      }
      if (infoPages.length > 0) result.infoPages = infoPages;
    }

    // Additional topics: one topic per line after "נושאים נוספים שאולי יתאימו:"
    const additionalMatch = rawAnswer.match(
      /נושאים נוספים שאולי יתאימו:\s*\n+([\s\S]*?)(?=\nלא מצאתי תשובה|$)/
    );
    if (additionalMatch) {
      const topics = additionalMatch[1]
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);
      if (topics.length > 0) result.additionalTopics = topics;
    }

    // Contact form URL: bare URL on the line after "לא מצאתי תשובה, רוצה להגיש פנייה?"
    const contactMatch = rawAnswer.match(
      /לא מצאתי תשובה[^\n]*\n+(https?:\/\/\S+)/
    );
    if (contactMatch) {
      result.contactFormUrl = contactMatch[1].trim();
    }

    return result;
  }

  // ── FORMAT 1 (legacy): uses "נושא:", "דפי מידע:", "לינק לטופס פניה:" ────────
  const topicMatch = rawAnswer.match(
    /נושא:\s*(.+?)(?=\s*דפי מידע:|\s*נושאים נוספים|\s*לינק לטופס|$)/s
  );
  if (topicMatch) {
    result.mainTopic = topicMatch[1].trim();
  }

  const infoPagesMatch = rawAnswer.match(
    /דפי מידע:\s*(.*?)(?=\s*נושאים נוספים|\s*לינק לטופס|$)/s
  );
  if (infoPagesMatch) {
    const section = infoPagesMatch[1].trim().replace(/^\?\?\s*/, "");
    const urlRegex = /https?:\/\/\S+/g;
    const urls: string[] = [];
    let m: RegExpExecArray | null;
    while ((m = urlRegex.exec(section)) !== null) {
      urls.push(m[0]);
    }
    if (urls.length > 0) {
      const infoPages: InfoPage[] = [];
      let remaining = section;
      for (const url of urls) {
        const urlIdx = remaining.indexOf(url);
        const title = remaining.substring(0, urlIdx).trim().replace(/^\?\?\s*/, "");
        infoPages.push({ title: title || url, url });
        remaining = remaining.substring(urlIdx + url.length).trim();
      }
      result.infoPages = infoPages;
    }
  }

  const additionalMatch = rawAnswer.match(
    /נושאים נוספים שאולי יתאימו:\s*(.*?)(?=\s*לינק לטופס|$)/s
  );
  if (additionalMatch) {
    // Each topic may contain " | " separating main-topic from sub-topic —
    // that is NOT a delimiter between topics. Split by newline instead.
    const raw = additionalMatch[1].trim();
    const lines = raw.split("\n").map((t) => t.trim()).filter(Boolean);
    result.additionalTopics = lines.length > 0 ? lines : raw ? [raw] : [];
  }

  const contactMatch = rawAnswer.match(/לינק לטופס פניה:\s*(https?:\/\/\S+)/);
  if (contactMatch) {
    result.contactFormUrl = contactMatch[1].trim();
  }

  return result;
}
