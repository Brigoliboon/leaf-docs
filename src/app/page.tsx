import Image from "next/image";
import mark from "./icon.svg";
import illustration from "./workspace.svg";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5 sm:px-12">
        <div className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Image src={mark} alt="" width={30} height={30} />
          Leaf
        </div>
        <span className="rounded-full bg-forest/8 px-3 py-1 text-sm font-medium text-forest">
          Early preview
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pt-10 pb-24 text-center">
        <Image src={illustration} alt="" width={352} height={236} priority />
        <h1 className="mt-8 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          A fresh page for your team
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
          Leaf is a shared writing space in development.
          Editing and sharing aren’t available in this preview.
        </p>
      </main>
    </div>
  );
}
