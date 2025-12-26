import * as React from "react";
import { PCFContext } from "../services/PcfTypes";
import { DocumentService, DocumentRow } from "../services/DocumentService";

interface Props {
  context: PCFContext;
  reloadKey: number;
  showAll: boolean;
  selectedId: string | null;
  onSelect: (row: DocumentRow) => void;
}

export const DocumentGrid: React.FC<Props> = ({
  context,
  reloadKey,
  showAll,
  selectedId,
  onSelect
}) => {
  const svc = React.useMemo(() => new DocumentService(context), [context]);
  const [rows, setRows] = React.useState<DocumentRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  const contactId = svc.getContactId();

  const load = React.useCallback(async () => {
    if (!contactId) return;
    setLoading(true);
    try {
      const data = await svc.loadByContact(contactId, showAll);
      setRows(data);
    } finally {
      setLoading(false);
    }
  }, [svc, contactId, showAll]);

  React.useEffect(() => {
    void load();
  }, [load, reloadKey]);

  if (!contactId) return <div className="mcg-card">No contact context.</div>;
  if (loading) return <div className="mcg-card mcg-loading">Loading documents…</div>;

  return (
    <div className="mcg-card">
      <div className="mcg-tableWrap">
        <table className="mcg-table">
          <thead>
            <tr>
              <th>Document Name</th>
              <th>Category</th>
              <th>Sub Category</th>
              <th>Status</th>
              <th>Expiry Date</th>
              <th>File Type</th>
              <th>Comments</th>
              <th>Modified Date</th>
              <th>Modified By</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={9} className="mcg-empty">No documents found.</td>
              </tr>
            )}

            {rows.map((r) => (
              <tr
                key={r.id}
                className={r.id === selectedId ? "mcg-rowSelected" : ""}
                onClick={() => onSelect(r)}
              >
                <td>{r.name}</td>
                <td>{r.categoryLabel ?? ""}</td>
                <td>{r.subcategoryLabel ?? ""}</td>
                <td>{r.statusLabel ?? ""}</td>
                <td>{r.expiryDate ?? ""}</td>
                <td>{r.fileType ?? ""}</td>
                <td className="mcg-cellEllipsis" title={r.comments ?? ""}>{r.comments ?? ""}</td>
                <td>{r.modifiedOn ?? ""}</td>
                <td>{r.modifiedBy ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mcg-footNote">Rows: {rows.length}</div>
    </div>
  );
};
