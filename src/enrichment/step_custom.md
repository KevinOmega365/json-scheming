# Step Custom (step_custom)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `Assembly`

Status: draft

Examples:
- `"Integrations.Interface.PimsUtilities"`
- `"Integrations.Interface.PrimaVera"`

## `Class`

Status: draft

Examples:
- `"Integrations.Interface.PimsUtilities.Facade"`
- `"Integrations.Interface.PrimaVera.Facade"`

## `Method`

Status: draft

Examples:
- `"ExtractDataFromFile"`
- `"QueryEndpoint"`

## `Table`

Status: draft

Examples:
- `"ltbv_Import_DTS_DCS_ResponseToComments"`
- `"ltbv_Import_PrimaVera_Projects"`
- `"ltbv_Import_PrimaVera_ActivityCodeAssignments"`

## `AutoCreateTableView`

Status: draft

Examples:
- `false`

## `FilesToProcessView`

Status: draft

Examples:
- `"lviw_Import_DTS_DCS_ResponseToCommentsFiles"`

## `FilterOnCurrentBatchRef`

Status: draft

Examples:
- `true`

## `FieldMappings`

Status: draft

## `FieldMappings[]`

Status: draft

## `FieldMappings[].Column`

Status: draft

Examples:
- `"_md5hash"`
- `"Comment ID"`
- `"Comment"`

## `FieldMappings[].DBColumnName`

Status: draft

Examples:
- `"_md5hash"`
- `"CommentID"`
- `"Comment"`

## `FieldMappings[].Source`

Status: draft

Examples:
- `"View"`

## `FieldMappings[].Required`

Status: draft

Examples:
- `true`
- `false`

## `FieldMappings[].RegexPatternMatch`

Status: draft

Examples:
- `"^\\d+$"`
- `"^(?!\\s*$).+"`

## `QuerySystem`

Status: draft

Examples:
- `"PrimaVera (P6WS)"`

## `QueryName`

Status: draft

Examples:
- `"Query Endpoint"`

## `QueryMethod`

Status: draft

Examples:
- `"ImportProjects"`
- `"ImportActivityCodeAssignments"`
- `"ImportUDFValues"`

## `Filter`

Status: draft

Examples:
- `""`
- `"ProjectObjectId <> 71338"`
- `"ProjectObjectId=71338 AND ActivityCodeObjectId > 250000"`

## `ProjectsToProcessView`

Status: draft

Examples:
- `"lviw_Import_PrimaVera_ProjectsToProcess"`
