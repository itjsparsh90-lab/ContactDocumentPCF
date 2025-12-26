import * as React from "react";
import { PCFContext } from "../services/PcfTypes";
import { DocumentGrid } from "./DocumentGrid";
import { UploadPanel } from "./UploadPanel";
import { UploadDialog } from "./UploadDialog";
import { DocumentRow } from "../services/DocumentService";

interface AppProps {
  context: PCFContext;
}

export const App: React.FC<AppProps> = ({ context }) => {
  const [reloadKey, setReloadKey] = React.useState(0);

  const [selected, setSelected] = React.useState<DocumentRow | null>(null);
  const [showAll, setShowAll] = React.useState(false);

  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [updateOpen, setUpdateOpen] = React.useState(false);

  const refresh = () => setReloadKey((k) => k + 1);

  return (
    <div className="mcg-root">
      {/* Subgrid-like toolbar (matches your screenshots) */}
      <div className="mcg-subgridBar">
        <div className="mcg-subgridLeft">
          <label className="mcg-check">
            <input
              type="checkbox"
              checked={selected === null}
              onChange={() => setSelected(null)}
            />
            <span>Clear Selection</span>
          </label>

          <label className="mcg-check">
            <input
              type="checkbox"
              checked={showAll}
              onChange={(e) => setShowAll(e.target.checked)}
            />
            <span>Show All</span>
          </label>
        </div>

        <div className="mcg-barActions">
          <button
            className="mcg-btn2"
            disabled={!selected?.documentLink}
            onClick={() => {
              if (selected?.documentLink) {
                window.open(selected.documentLink, "_blank", "noopener,noreferrer");
              }
            }}
          >
            Open Documents
          </button>

          <button
            className="mcg-btn2"
            disabled={!selected}
            onClick={() => setUpdateOpen(true)}
          >
            Update Document
          </button>

          <button className="mcg-btn2 primary" onClick={() => setUploadOpen(true)}>
            Upload
          </button>

          <button className="mcg-btn2" onClick={refresh}>
            Refresh
          </button>
        </div>
      </div>

      <DocumentGrid
        context={context}
        reloadKey={reloadKey}
        showAll={showAll}
        selectedId={selected?.id ?? null}
        onSelect={(r) => setSelected(r)}
      />

      {/* Inline panel below the grid (NOT a modal) */}
      {uploadOpen && (
        <UploadPanel
          context={context}
          onClose={() => setUploadOpen(false)}
          onUploaded={() => {
            setUploadOpen(false);
            refresh();
          }}
        />
      )}

      {/* Small modal for Update Document */}
      {updateOpen && selected && (
        <UploadDialog
          context={context}
          row={selected}
          onClose={() => setUpdateOpen(false)}
          onUpdated={() => {
            setUpdateOpen(false);
            refresh();
          }}
        />
      )}
    </div>
  );
};
