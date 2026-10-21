import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { legalDocBySlug, legalDocs, type LegalDoc } from "@/config/legal";
import { site } from "@/config/site";

export const Route = createFileRoute("/legal/$doc")({
  staticData: { sitemap: true },
  loader: ({ params }) => {
    const doc = legalDocBySlug[params.doc];
    if (!doc) throw notFound();
    return { doc };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },{ title: "Unavailable" }, { name: "robots", content: "noindex" }],
      };
    }
    const title = `${loaderData.doc.title} | ${site.brand.name}`;
    return {
      meta: [
        { title },
        { name: "description", content: loaderData.doc.intro.slice(0, 155) },
        { property: "og:title", content: title },
        { property: "og:description", content: loaderData.doc.intro.slice(0, 155) },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: LegalPage,
});

function LegalPage() {
  const { doc } = Route.useLoaderData() as { doc: LegalDoc };

  return (
    <div className="mx-auto max-w-6xl gap-12 px-4 py-14 lg:grid lg:grid-cols-[1fr_240px]">
      <article>
        <p className="eyebrow text-muted-foreground">Legal</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{doc.title}</h1>
        <div className="gold-rule mt-4" />
        <p className="mt-5 max-w-2xl text-muted-foreground">{doc.intro}</p>

        <div className="mt-10 space-y-9">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-lg font-semibold">{s.heading}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      <aside className="mt-12 lg:mt-16">
        <p className="eyebrow text-muted-foreground">All policies</p>
        <ul className="mt-4 space-y-2 text-sm">
          {legalDocs.map((d) => (
            <li key={d.slug}>
              <Link
                to="/legal/$doc"
                params={{ doc: d.slug }}
                className="text-muted-foreground hover:text-foreground hover:underline"
                activeProps={{ className: "font-semibold text-foreground" }}
              >
                {d.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
