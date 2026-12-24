import KeysPanel from "./KeysPanel";

export default function KeysPage() {
  return (
    <div>
      <div className="jb-page-head">
        <h1>API Keys</h1>
        <p>MyJoby is free because it runs on your own free accounts. Add them here once.</p>
      </div>
      <KeysPanel />
    </div>
  );
}
