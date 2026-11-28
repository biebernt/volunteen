import Link from "next/link";
import type { Category } from "@/lib/types";
import { Badge } from "./ui";

type Params = Record<string, string | undefined>;

function buildQuery(base: Params, overrides: Params): string {
  const params = new URLSearchParams();
  const merged = { ...base, ...overrides };
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function QuestFilters({
  categories,
  locations,
  current,
  basePath,
}: {
  categories: Category[];
  locations: string[];
  current: Params;
  basePath: string;
}) {
  return (
    <>
      <div className="chips mb-2">
        <Link className="chip" data-active={!current.category} href={`${basePath}${buildQuery(current, { category: undefined })}`}>
          All causes
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            className="chip"
            data-active={current.category === category.slug}
            href={`${basePath}${buildQuery(current, { category: category.slug })}`}
          >
            <span aria-hidden="true">{category.icon}</span> {category.name}
          </Link>
        ))}
      </div>

      <form className="filters" method="get" action={basePath}>
        <div className="field" style={{ flex: "2 1 200px" }}>
          <label className="label" htmlFor="q">
            Search
          </label>
          <input
            className="input"
            id="q"
            name="q"
            placeholder="River, shelter, radio…"
            defaultValue={current.q ?? ""}
          />
        </div>
        {current.category ? <input type="hidden" name="category" value={current.category} /> : null}

        <div className="field">
          <label className="label" htmlFor="location">
            Location
          </label>
          <select className="select" id="location" name="location" defaultValue={current.location ?? ""}>
            <option value="">Anywhere</option>
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="label" htmlFor="difficulty">
            Difficulty
          </label>
          <select className="select" id="difficulty" name="difficulty" defaultValue={current.difficulty ?? ""}>
            <option value="">Any</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="field">
          <label className="label" htmlFor="type">
            Type
          </label>
          <select className="select" id="type" name="type" defaultValue={current.type ?? ""}>
            <option value="">Any</option>
            <option value="field">On site</option>
            <option value="workshop">Workshop</option>
            <option value="event">Event</option>
            <option value="remote">Remote</option>
          </select>
        </div>

        <div className="field">
          <label className="label" htmlFor="from">
            From
          </label>
          <input className="input" type="date" id="from" name="from" defaultValue={current.from ?? ""} />
        </div>

        <div className="field">
          <label className="label" htmlFor="to">
            To
          </label>
          <input className="input" type="date" id="to" name="to" defaultValue={current.to ?? ""} />
        </div>

        <div className="field">
          <label className="label" htmlFor="availability">
            Availability
          </label>
          <select
            className="select"
            id="availability"
            name="availability"
            defaultValue={current.availability ?? ""}
          >
            <option value="">All</option>
            <option value="open">Spots available</option>
            <option value="full">Full</option>
          </select>
        </div>

        <button type="submit" className="btn btn-outline">
          Filter
        </button>
        <Link className="btn btn-ghost" href={basePath}>
          Reset
        </Link>
      </form>
    </>
  );
}

export function FilterSummary({ count, current }: { count: number; current: Params }) {
  const active = ["category", "q", "location", "difficulty", "type", "availability", "from", "to"].filter(
    (key) => Boolean(current[key]),
  );
  return (
    <div className="row" style={{ justifyContent: "space-between" }}>
      <p className="tiny muted">
        {count} {count === 1 ? "Quest" : "Quests"} found
      </p>
      {active.length > 0 ? (
        <div className="row" style={{ gap: "0.35rem" }}>
          <span className="tiny muted-2">Filters:</span>
          {active.map((key) => (
            <Badge key={key} tone="badge-violet">
              {key}: {current[key]}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}
