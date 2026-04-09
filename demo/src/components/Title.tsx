export function Title() {
  return (
    <h1 className="fixed bottom-4 left-4 z-10 flex flex-wrap items-end font-bold select-none">
      <span className="text-2xl md:text-5xl lg:text-6xl">
        {process.env.PACKAGE_NAME}
      </span>
    </h1>
  );
}
