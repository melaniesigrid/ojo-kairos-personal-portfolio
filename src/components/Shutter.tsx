// Four blades that close over a section while it changes. Driven by animation/turns.js.
export default function Shutter({ name }: { name: string }) {
  return (
    <div className="shutter" data-shutter={name} data-hit="2" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
