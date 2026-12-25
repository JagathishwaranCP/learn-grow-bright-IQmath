import { useState } from "react";
import { toast } from "sonner";

import { LimitDialog } from "@/components/app/LimitDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { useSession } from "@/lib/session";

export function ArticleReader({
  id,
  slug,
  title,
  premium,
}: {
  id: string;
  slug: string;
  title: string;
  premium: boolean;
}) {
  const { content, ready } = useCatalog();
  const body = content.articles[slug];
  const { user } = useSession();
  const activity = useActivity();
  const [unlocked, setUnlocked] = useState(!premium);
  const [comment, setComment] = useState("");
  const [limitOpen, setLimitOpen] = useState(false);

  if (!ready) return <p className="container-page py-8">Loading article…</p>;
  if (!body) return <p className="container-page py-8">Article not found.</p>;

  return (
    <article className="container-page max-w-3xl py-3">
      <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">{title}</h1>
      <p className="mt-3 text-base text-muted-foreground">{unlocked ? body.full : body.free}</p>
      {!unlocked ? (
        <Button
          type="button"
          className="mt-4"
          onClick={() => {
            if (!user) {
              toast.error("Sign in to unlock the full article.");
              return;
            }
            if (!activity.consume("premiumArticlesPerMonth", id)) {
              setLimitOpen(true);
              return;
            }
            setUnlocked(true);
          }}
        >
          Unlock full article
        </Button>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!user) {
              toast.error("Sign in to like.");
              return;
            }
            activity.likeArticle(id);
          }}
        >
          {activity.state.likedArticles.includes(id) ? "Liked" : "Like"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            void navigator.clipboard.writeText(window.location.href).then(() => toast.success("Link copied"));
          }}
        >
          Share
        </Button>
      </div>
      <div className="mt-8">
        <h2 className="font-semibold text-navy">Comments</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {(activity.state.comments[id] ?? []).map((entry) => (
            <li key={entry} className="rounded-lg bg-secondary px-3 py-2">
              {entry}
            </li>
          ))}
        </ul>
        <Textarea className="mt-3" value={comment} onChange={(event) => setComment(event.target.value)} />
        <Button
          type="button"
          className="mt-2"
          onClick={() => {
            if (!user) {
              toast.error("Sign in to comment.");
              return;
            }
            if (!comment.trim()) return;
            activity.addComment(id, comment.trim());
            setComment("");
          }}
        >
          Comment
        </Button>
      </div>
      <LimitDialog open={limitOpen} onOpenChange={setLimitOpen} />
    </article>
  );
}
