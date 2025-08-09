import { useEffect, useState } from "react";

const fallback = [
  { content: "Small steps every day lead to big results.", author: "Anon" },
  { content: "Focus on the process, not the outcome.", author: "Anon" },
  { content: "Your future is created by what you do today, not tomorrow.", author: "Anon" },
  { content: "Mistakes are proof that you’re trying.", author: "Anon" },
];

export default function QuotesFeed() {
  const [quotes, setQuotes] = useState(fallback);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("https://api.quotable.io/quotes?tags=education|motivational&limit=10");
        const json = await res.json();
        if (json?.results?.length) {
          setQuotes(json.results.map((q: any) => ({ content: q.content, author: q.author })));
        }
      } catch {}
    };
    load();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % quotes.length), 5000);
    return () => clearInterval(t);
  }, [quotes]);

  const q = quotes[idx];

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Motivation</h2>
      <blockquote className="text-lg leading-relaxed">
        “{q.content}”
      </blockquote>
      <p className="text-sm text-muted-foreground mt-1">— {q.author}</p>
    </div>
  );
}
