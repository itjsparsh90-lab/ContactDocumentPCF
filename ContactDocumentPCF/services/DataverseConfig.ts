export const DV = {
  table: "mcg_documentextension",

  col: {
    id: "mcg_documentextensionid",
    name: "mcg_name",
    category: "mcg_category",
    subcategory: "mcg_subcategory",
    documentLink: "mcg_documentlink",
    contact: "mcg_contact",
    caseLookup: "mcg_case",

    // Optional fields (fill real logical names if they exist)
    comments: "mcg_comments___FILL_IF_EXISTS___",
    associatedCasesText: "mcg_associatedcases___FILL_IF_EXISTS___",

    // ✅ Added for Update dialog + Grid columns (fill real names if available)
    expiryDate: "mcg_expirydate___FILL_IF_EXISTS___",
    fileType: "mcg_filetype___FILL_IF_EXISTS___",

    // ✅ IMPORTANT: Screenshot shows "Added in Error" / "Expired"
    // That is NOT system statecode. It is a custom Choice field.
    documentStatus: "mcg_documentstatus___FILL_IF_EXISTS___",

    // system
    statecode: "statecode",
    modifiedon: "modifiedon",
    modifiedby: "modifiedby",
    createdon: "createdon"
  },

  // ✅ Add choices used by Upload + Update UI
  // Replace values with your actual option values later
  choices: {
    category: [
      { label: "I&D Form", value: 100000000 },
      { label: "Unable to Contact Letter", value: 100000001 },
      { label: "LHSR", value: 100000002 },
      { label: "MPRA", value: 100000003 },
      { label: "SMILE Referral Form", value: 100000004 },
      { label: "MCO Referral", value: 100000005 }
    ],
    subcategory: [
      { label: "Applications", value: 100000000 },
      { label: "Intake", value: 100000001 }
    ],
    documentStatus: [
      { label: "Active", value: 100000000 },
      { label: "Added in Error", value: 100000001 },
      { label: "Expired", value: 100000002 }
    ]
  },

  // ✅ Custom API name
  uploadCustomApiName: "mcg_UploadContactDocumentV2",

  // ✅ Custom API params
  // (Your old config had fileContent/fileSize/fileType. Keeping those too, but new UI uses FileBytesBase64.)
  uploadApiParams: {
    contactId: "ContactId",
    fileName: "FileName",
    fileCategory: "FileCategory",
    fileSubCategory: "FileSubCategory",

    // NEW standard for your action
    fileBytesBase64: "FileBytesBase64",
    comments: "Comments",
    verifiedDocument: "VerifiedDocument",

    // old keys (kept so nothing breaks if some old code still references them)
    fileContent: "FileContent",
    fileSize: "FileSize",
    fileType: "FileType"
  }
};
