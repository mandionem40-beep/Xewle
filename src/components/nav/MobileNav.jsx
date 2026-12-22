import { Link } from "@tanstack/react-router";

const ITEM =
  "flex h-[3.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-full text-[10px] tracking-tight text-plum/75 transition duration-300 active:scale-95 data-[status=active]:bg-white data-[status=active]:font-medium data-[status=active]:text-plum data-[status=active]:shadow-[0_8px_18px_-10px_rgba(74,21,48,0.5)]";

function NavItem({ item }) {
  const { icon: Icon, label, ...link } = item;
  return (
    <Link {...link} activeOptions={{ exact: true, includeHash: true }} className={ITEM}>
      <Icon className="size-5" strokeWidth={1.8} />
      <span className="max-w-full truncate px-0.5">{label}</span>
    </Link>
  );
}

// Barre flottante en verre, à portée du pouce : deux entrées, l'action principale, deux entrées.
export default function MobileNav({ items, action }) {
  const { icon: ActionIcon, label, ...actionLink } = action;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <nav
        aria-label="Navigation principale"
        className="glass pointer-events-auto mx-auto grid max-w-md grid-cols-5 items-center gap-0.5 rounded-full p-1.5"
      >
        {items.slice(0, 2).map((item) => (
          <NavItem key={item.label} item={item} />
        ))}
        <Link
          {...actionLink}
          aria-label={label}
          className="btn-plum mx-auto grid size-[3.25rem] place-items-center rounded-full text-gold-soft"
        >
          <ActionIcon className="size-6" />
        </Link>
        {items.slice(2, 4).map((item) => (
          <NavItem key={item.label} item={item} />
        ))}
      </nav>
    </div>
  );
}
