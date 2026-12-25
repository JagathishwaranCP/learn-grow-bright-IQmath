import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { kindLabels, type CatalogItem, type Faq, type ListingKind, type ListingStatus } from "@/lib/catalog";
import { isAccess, isListingKind, isMode, isStatus, kindAreas, listingKinds } from "@/lib/catalog-store";
import { accessLabels, type Access } from "@/lib/site-data";

function lines(value: string) {
  return value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function faqsFromText(value: string): Faq[] {
  return lines(value).flatMap((entry) => {
    const [q, ...rest] = entry.split("|");
    const question = q?.trim() ?? "";
    const answer = rest.join("|").trim();
    return question && answer ? [{ q: question, a: answer }] : [];
  });
}

export function ListingForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial: CatalogItem;
  submitLabel: string;
  onSubmit: (item: CatalogItem) => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [kind, setKind] = useState<ListingKind>(initial.kind);
  const [organiser, setOrganiser] = useState(initial.organiser);
  const [summary, setSummary] = useState(initial.summary);
  const [description, setDescription] = useState(initial.description);
  const [access, setAccess] = useState<Access>(initial.access);
  const [price, setPrice] = useState(String(initial.priceInr));
  const [category, setCategory] = useState(initial.category);
  const [level, setLevel] = useState(initial.level);
  const [language, setLanguage] = useState(initial.language);
  const [duration, setDuration] = useState(initial.duration);
  const [rating, setRating] = useState(String(initial.rating));
  const [mode, setMode] = useState<CatalogItem["mode"]>(initial.mode);
  const [status, setStatus] = useState<ListingStatus>(initial.status);
  const [tags, setTags] = useState(initial.tags.join(", "));
  const [featured, setFeatured] = useState(initial.featured);
  const [premium, setPremium] = useState(Boolean(initial.premium));
  const [whatYouGet, setWhatYouGet] = useState(initial.whatYouGet.join("\n"));
  const [eligibility, setEligibility] = useState(initial.eligibility);
  const [faqs, setFaqs] = useState(initial.faqs.map((faq) => `${faq.q} | ${faq.a}`).join("\n"));
  const [startsOn, setStartsOn] = useState(initial.startsOn ?? "");
  const [endsOn, setEndsOn] = useState(initial.endsOn ?? "");
  const [seatsLeft, setSeatsLeft] = useState(initial.seatsLeft === undefined ? "" : String(initial.seatsLeft));
  const [prize, setPrize] = useState(initial.prize ?? "");
  const [teamSize, setTeamSize] = useState(initial.teamSize ?? "");

  return (
    <form
      className="space-y-3 rounded-2xl border border-border bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const seats = Number(seatsLeft);
        onSubmit({
          id: initial.id,
          banner: initial.banner,
          title: title.trim(),
          slug: slug.trim(),
          kind,
          area: kindAreas[kind],
          organiser: organiser.trim(),
          summary: summary.trim(),
          description: description.trim() || summary.trim(),
          access,
          priceInr: Number(price) || 0,
          category: category.trim() || "General",
          level: level.trim() || "All levels",
          language: language.trim() || "English",
          duration: duration.trim() || "Self paced",
          rating: Number(rating) || 0,
          mode,
          status,
          tags: tags
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean),
          featured,
          premium,
          whatYouGet: lines(whatYouGet),
          eligibility: eligibility.trim(),
          faqs: faqsFromText(faqs),
          ...(startsOn ? { startsOn } : {}),
          ...(endsOn ? { endsOn } : {}),
          ...(seatsLeft && Number.isFinite(seats) ? { seatsLeft: seats } : {}),
          ...(prize.trim() ? { prize: prize.trim() } : {}),
          ...(teamSize.trim() ? { teamSize: teamSize.trim() } : {}),
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" required />
        <Input value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="Slug" />
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={kind}
          onChange={(event) => {
            if (isListingKind(event.target.value)) setKind(event.target.value);
          }}
        >
          {listingKinds.map((entry) => (
            <option key={entry} value={entry}>
              {kindLabels[entry]}
            </option>
          ))}
        </select>
        <Input value={organiser} onChange={(event) => setOrganiser(event.target.value)} placeholder="Organiser" />
        <Input value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" />
        <Input value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Price INR" />
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={access}
          onChange={(event) => {
            if (isAccess(event.target.value)) setAccess(event.target.value);
          }}
        >
          {Object.entries(accessLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={status}
          onChange={(event) => {
            if (isStatus(event.target.value)) setStatus(event.target.value);
          }}
        >
          <option value="open">open</option>
          <option value="upcoming">upcoming</option>
          <option value="live">live</option>
          <option value="ended">ended</option>
          <option value="recorded">recorded</option>
        </select>
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={mode}
          onChange={(event) => {
            if (isMode(event.target.value)) setMode(event.target.value);
          }}
        >
          <option value="online">online</option>
          <option value="offline">offline</option>
          <option value="hybrid">hybrid</option>
        </select>
        <Input value={level} onChange={(event) => setLevel(event.target.value)} placeholder="Level" />
        <Input value={language} onChange={(event) => setLanguage(event.target.value)} placeholder="Language" />
        <Input value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Duration" />
        <Input value={rating} onChange={(event) => setRating(event.target.value)} placeholder="Rating" />
        <Input value={startsOn} onChange={(event) => setStartsOn(event.target.value)} placeholder="Starts on" />
        <Input value={endsOn} onChange={(event) => setEndsOn(event.target.value)} placeholder="Ends on" />
        <Input value={seatsLeft} onChange={(event) => setSeatsLeft(event.target.value)} placeholder="Seats left" />
        <Input value={prize} onChange={(event) => setPrize(event.target.value)} placeholder="Prize" />
        <Input value={teamSize} onChange={(event) => setTeamSize(event.target.value)} placeholder="Team size" />
        <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Tags, comma separated" />
      </div>
      <Textarea value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Summary" required />
      <Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" />
      <Textarea value={eligibility} onChange={(event) => setEligibility(event.target.value)} placeholder="Eligibility" />
      <Textarea value={whatYouGet} onChange={(event) => setWhatYouGet(event.target.value)} placeholder="What you get, one per line" />
      <Textarea value={faqs} onChange={(event) => setFaqs(event.target.value)} placeholder="FAQs, one per line: question | answer" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
        Featured
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={premium} onChange={(event) => setPremium(event.target.checked)} />
        Premium
      </label>
      <Button type="submit" className="rounded-full">
        {submitLabel}
      </Button>
    </form>
  );
}
