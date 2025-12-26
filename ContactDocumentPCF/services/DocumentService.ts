import { DV } from "./DataverseConfig";
import { PCFContext, getCurrentEntityId } from "./PcfTypes";

export interface DocumentRow {
  id: string;
  name: string;

  categoryValue?: number | null;
  subcategoryValue?: number | null;
  statusValue?: number | null;

  categoryLabel?: string;
  subcategoryLabel?: string;
  statusLabel?: string;

  expiryDate?: string;
  expiryDateRaw?: string;

  fileType?: string;
  comments?: string;

  modifiedOn?: string;
  modifiedBy?: string;

  documentLink?: string;
}

type RetrieveEntity = Record<string, unknown>;

const getFormatted = (e: RetrieveEntity, col: string): string | undefined => {
  const key = `${col}@OData.Community.Display.V1.FormattedValue`;
  const v = e[key];
  return typeof v === "string" ? v : undefined;
};

const getString = (e: RetrieveEntity, col: string): string | undefined => {
  const v = e[col];
  return typeof v === "string" ? v : undefined;
};

const getNumber = (e: RetrieveEntity, col: string): number | null => {
  const v = e[col];
  if (typeof v === "number") return v;
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
  return null;
};

export class DocumentService {
  constructor(private readonly context: PCFContext) {}

  public getContactId(): string {
    return getCurrentEntityId(this.context);
  }

  public async loadByContact(contactId: string, showAll: boolean): Promise<DocumentRow[]> {
    const cols = [
      DV.col.id,
      DV.col.name,
      DV.col.category,
      DV.col.subcategory,
      DV.col.documentStatus,
      DV.col.expiryDate,
      DV.col.fileType,
      DV.col.comments,
      DV.col.documentLink,
      DV.col.modifiedon,
      DV.col.modifiedby,
      DV.col.statecode
    ]
      .filter((c) => !!c && !String(c).includes("___FILL"))
      .join(",");

    const filterBase = `${DV.col.contact} eq ${this.guidLiteral(contactId)}`;
    const filter = showAll ? filterBase : `${filterBase} and ${DV.col.statecode} eq 0`;

    const query = `?$select=${cols}&$filter=${filter}&$orderby=${DV.col.modifiedon} desc`;
    const res = await this.context.webAPI.retrieveMultipleRecords(DV.table, query);

    const entities = (res.entities ?? []) as RetrieveEntity[];
    return entities.map((e) => this.mapRow(e));
  }

  public async updateRow(id: string, patch: ComponentFramework.WebApi.Entity): Promise<void> {
    await this.context.webAPI.updateRecord(DV.table, id, patch);
  }

  private guidLiteral(id: string): string {
    return `guid'${String(id).replace(/[{}]/g, "")}'`;
  }

  private mapRow(e: RetrieveEntity): DocumentRow {
    const expiryRaw =
      DV.col.expiryDate && !DV.col.expiryDate.includes("___FILL")
        ? getString(e, DV.col.expiryDate)
        : undefined;

    const expiryFormatted =
      expiryRaw && DV.col.expiryDate ? (getFormatted(e, DV.col.expiryDate) ?? expiryRaw) : undefined;

    return {
      id: getString(e, DV.col.id) ?? "",
      name: getString(e, DV.col.name) ?? "",

      categoryValue: DV.col.category ? getNumber(e, DV.col.category) : null,
      subcategoryValue: DV.col.subcategory ? getNumber(e, DV.col.subcategory) : null,
      statusValue:
        DV.col.documentStatus && !DV.col.documentStatus.includes("___FILL")
          ? getNumber(e, DV.col.documentStatus)
          : null,

      categoryLabel: DV.col.category ? getFormatted(e, DV.col.category) : undefined,
      subcategoryLabel: DV.col.subcategory ? getFormatted(e, DV.col.subcategory) : undefined,
      statusLabel:
        DV.col.documentStatus && !DV.col.documentStatus.includes("___FILL")
          ? getFormatted(e, DV.col.documentStatus)
          : undefined,

      expiryDate: expiryFormatted,
      expiryDateRaw: expiryRaw ? expiryRaw.substring(0, 10) : "",

      fileType:
        DV.col.fileType && !DV.col.fileType.includes("___FILL")
          ? (getFormatted(e, DV.col.fileType) ?? getString(e, DV.col.fileType))
          : undefined,

      comments:
        DV.col.comments && !DV.col.comments.includes("___FILL") ? getString(e, DV.col.comments) : undefined,

      modifiedOn: DV.col.modifiedon ? (getFormatted(e, DV.col.modifiedon) ?? getString(e, DV.col.modifiedon)) : undefined,
      modifiedBy: DV.col.modifiedby ? getFormatted(e, DV.col.modifiedby) : undefined,

      documentLink: DV.col.documentLink ? getString(e, DV.col.documentLink) : undefined
    };
  }
}
