import * as React from "react";
import { PCFContext, getXrmNavigation } from "../services/PcfTypes";
import { DV } from "../services/DataverseConfig";
import { DocumentService } from "../services/DocumentService";

interface Props {
  context: PCFContext;
  onClose: () => void;
  onUploaded: () => void;
}

interface ApiResult {
  Success?: boolean;
  Message?: string;
  UploadedDocumentId?: string;
  DocumentLink?: string;
}

interface ExecuteResponseLike {
  ok: boolean;
  json: () => Promise<unknown>;
}

type ExecuteFn = (request: unknown) => Promise<ExecuteResponseLike>;

const getErrorMessage = (e: unknown): string => {
  if (e instanceof Error) return e.message;
  try {
    return JSON.stringify(e);
  } catch {
    return "Unknown error";
  }
};

export const UploadPanel: React.FC<Props> = ({ context, onClose, onUploaded }) => {
  const svc = React.useMemo(() => new DocumentService(context), [context]);

  const [category, setCategory] = React.useState<number | "">("");
  const [subcategory, setSubcategory] = React.useState<number | "">("");
  const [comments, setComments] = React.useState("");
  const [verified, setVerified] = React.useState(false);

  const [file, setFile] = React.useState<File | null>(null);
  const [busy, setBusy] = React.useState(false);

  const contactId = svc.getContactId();
  const nav = getXrmNavigation();

  const canSubmit = !!contactId && !busy && file !== null && category !== "" && subcategory !== "";

  const readFileAsBase64 = (f: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Unable to read file."));
      reader.onload = () => {
        const res = String(reader.result ?? "");
        const comma = res.indexOf(",");
        resolve(comma >= 0 ? res.substring(comma + 1) : res);
      };
      reader.readAsDataURL(f);
    });

  const callUploadApi = async (): Promise<ApiResult> => {
    if (!contactId || !file) throw new Error("Missing contact/file.");
    if (!DV.uploadCustomApiName || DV.uploadCustomApiName.includes("___FILL")) {
      throw new Error("Custom API name not configured in DataverseConfig.ts");
    }

    const base64 = await readFileAsBase64(file);
    const apiName = DV.uploadCustomApiName;

    // Build request dynamically with safe typing
    const req: Record<string, unknown> & { getMetadata?: () => unknown } = {};

    req[DV.uploadApiParams.contactId] = contactId;
    req[DV.uploadApiParams.fileName] = file.name;
    req[DV.uploadApiParams.fileCategory] = Number(category);
    req[DV.uploadApiParams.fileSubCategory] = Number(subcategory);

    const bytesKey = DV.uploadApiParams.fileBytesBase64 || DV.uploadApiParams.fileContent;
    req[bytesKey] = base64;

    if (DV.uploadApiParams.comments) req[DV.uploadApiParams.comments] = comments ?? "";
    if (DV.uploadApiParams.verifiedDocument) req[DV.uploadApiParams.verifiedDocument] = verified;

    req.getMetadata = () => {
      const pTypes: Record<string, unknown> = {};
      pTypes[DV.uploadApiParams.contactId] = { typeName: "Edm.Guid", structuralProperty: 1 };
      pTypes[DV.uploadApiParams.fileName] = { typeName: "Edm.String", structuralProperty: 1 };
      pTypes[DV.uploadApiParams.fileCategory] = { typeName: "Edm.Int32", structuralProperty: 1 };
      pTypes[DV.uploadApiParams.fileSubCategory] = { typeName: "Edm.Int32", structuralProperty: 1 };
      pTypes[bytesKey] = { typeName: "Edm.String", structuralProperty: 1 };

      if (DV.uploadApiParams.comments) {
        pTypes[DV.uploadApiParams.comments] = { typeName: "Edm.String", structuralProperty: 1 };
      }
      if (DV.uploadApiParams.verifiedDocument) {
        pTypes[DV.uploadApiParams.verifiedDocument] = { typeName: "Edm.Boolean", structuralProperty: 1 };
      }

      return {
        boundParameter: null,
        parameterTypes: pTypes,
        operationName: apiName,
        operationType: 0
      };
    };

    const webApiUnknown = context.webAPI as unknown as { execute?: ExecuteFn };
    if (!webApiUnknown.execute) throw new Error("context.webAPI.execute not available.");

    const response = await webApiUnknown.execute(req);

    if (!response?.ok) return {};

    const raw = await response.json();
    // Safe parse
    if (raw && typeof raw === "object") return raw as ApiResult;
    return {};
  };

  const submit = async () => {
    if (!canSubmit) return;

    setBusy(true);
    try {
      const result = await callUploadApi();

      if (result.Success !== true) {
        const msg = result.Message || "Upload failed. Check flow run history.";
        if (nav?.openAlertDialog) await nav.openAlertDialog({ text: msg });
        else alert(msg);
        return;
      }

      onUploaded();
    } catch (e: unknown) {
      const msg = getErrorMessage(e) || "Upload failed.";
      if (nav?.openAlertDialog) await nav.openAlertDialog({ text: msg });
      else alert(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mcg-uploadPanel">
      <div className="mcg-uploadPanelTop">
        <button className="mcg-xBtn" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="mcg-uploadPanelBody">
        <div className="mcg-uploadLeft">
          <div className="mcg-field">
            <label>File Category :</label>
            <select
              value={category === "" ? "" : String(category)}
              onChange={(e) => setCategory(e.target.value === "" ? "" : Number(e.target.value))}
              disabled={busy}
            >
              <option value="">--Select--</option>
              {DV.choices.category.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mcg-field">
            <label>File Sub Category :</label>
            <select
              value={subcategory === "" ? "" : String(subcategory)}
              onChange={(e) => setSubcategory(e.target.value === "" ? "" : Number(e.target.value))}
              disabled={busy}
            >
              <option value="">--Select--</option>
              {DV.choices.subcategory.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mcg-field">
            <label>Comments :</label>
            <input value={comments} onChange={(e) => setComments(e.target.value)} disabled={busy} />
          </div>

          <div className="mcg-field mcg-inline">
            <label className="mcg-check">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                disabled={busy}
              />
              <span>Verified Document</span>
            </label>
          </div>
        </div>

        <div className="mcg-uploadRight">
          <div className="mcg-uploadLabel">File Upload :</div>
          <div className="mcg-fileBox">
            <div className="mcg-fileBoxText">{file ? file.name : "There is nothing attached."}</div>

            <label className="mcg-attach">
              <span>📎</span>
              <span>{file ? "Change file" : "Attach file"}</span>
              <input
                type="file"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                disabled={busy}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="mcg-uploadPanelFooter">
        <button className="mcg-btnOk" disabled={!canSubmit} onClick={() => void submit()}>
          {busy ? "Uploading..." : "OK"}
        </button>
      </div>
    </div>
  );
};
