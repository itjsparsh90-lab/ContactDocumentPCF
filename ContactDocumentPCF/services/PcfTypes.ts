// services/PcfTypes.ts

import { IInputs } from "../generated/ManifestTypes";

// Minimal safe shape we need from PCF context
export type PCFContext = ComponentFramework.Context<IInputs>;

// WebAPI types (PCF typing doesn't expose CreateResponse/UpdateResponse)
export interface WebApiLike {
  retrieveMultipleRecords(entityLogicalName: string, options?: string): Promise<ComponentFramework.WebApi.RetrieveMultipleResponse>;
  updateRecord(entityLogicalName: string, id: string, data: ComponentFramework.WebApi.Entity): Promise<unknown>;
  createRecord(entityLogicalName: string, data: ComponentFramework.WebApi.Entity): Promise<unknown>;
}

// Navigation helper (for alerts)
export interface XrmNavigationLike {
  openAlertDialog(options: { text: string; title?: string }): Promise<void>;
}

// Safely get current entityId in Model-driven context
export function getCurrentEntityId(context: PCFContext): string {
  // Try runtime (works in model-driven)
  const maybe = context as unknown as { mode?: { contextInfo?: { entityId?: string } } };
  const id = maybe.mode?.contextInfo?.entityId;
  return (id ?? "").replace(/[{}]/g, "");
}

export function getXrmNavigation(): XrmNavigationLike | undefined {
  const w = window as unknown as { Xrm?: { Navigation?: XrmNavigationLike } };
  return w.Xrm?.Navigation;
}
