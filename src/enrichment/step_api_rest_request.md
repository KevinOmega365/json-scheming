# Step API REST Request (step_api_rest_request)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `QuerySystem`

Status: draft

Examples:
- `"APIM (SCM-SAP)"`
- `"(GloboCorp Pims) Rest API HEALTH CHECK"`
- `"GloboCorp (MS Graph, Azure AD)"`

## `QueryName`

Status: draft

Examples:
- `"Purchase Order Headers"`
- `"Pims Rest API - HEALTH CHECK"`
- `"Import Users"`

## `Table`

Status: draft

Examples:
- `"ltbl_import_SAP_SCM_PurchaseOrderHeaders"`
- `"ltbv_Import_DataSamples"`
- `"ltbl_Import_ActiveDirectory_Office365Users_RAW"`

## `AutoCreateTableView`

Status: draft

Examples:
- `true`
- `false`

## `ExtraFields`

Status: draft

## `ExtraFields[]`

Status: draft

## `ExtraFields[].FieldName`

Status: draft

Examples:
- `"Plant"`
- `"Asset"`

## `ExtraFields[].FieldValue`

Status: draft

Examples:
- `"ATL"`
- `"ELY"`
- `"ARC"`

## `QueryUriSegments`

Status: draft

## `QueryUriSegments[]`

Status: draft

## `QueryUriSegments[].Segment`

Status: draft

Examples:
- `"$PLANTCODE$"`
- `"$WOREVISION$"`
- `"$ASSET$"`

## `QueryUriSegments[].SegmentValue`

Status: draft

Examples:
- `"3011"`
- `"COMMUN01"`
- `"ELY"`

## `TestSample`

Status: draft

Examples:
- `true`

## `ObjectTypeID`

Status: draft

Examples:
- `"Pims_API_HealthCheck"`
