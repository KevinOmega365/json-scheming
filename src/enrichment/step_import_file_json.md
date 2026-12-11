# Step Import File JSON (step_import_file_json)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `Directory`

Status: draft

Examples:
- `"G:\\SFTP\\GloboCorp\\MIPS"`
- `"G:\\SFTP\\GloboCorp\\BPCATC"`
- `"G:\\SFTP\\GloboCorp\\MIPS\\Files"`

## `FileName`

Status: draft

Examples:
- `"*_MIPS_PIMS_PROCESS.json"`
- `"PIMS_LINE.json"`
- `"PIMS_SPOOL.json"`

## `Table`

Status: draft

Examples:
- `"ltbl_Import_ACME_Mips_Process"`
- `"ltbv_CMS_Import_MipsLines"`
- `"ltbv_CMS_Import_MipsSpools"`

## `StoreMode`

Status: draft

Examples:
- `"TABULAR"`

## `DataRootPath`

Status: draft

Examples:
- `"."`

## `AutoCreateTableView`

Status: draft

Examples:
- `true`
- `false`

## `FilesToIgnore`

Status: draft

## `FilesToIgnore[]`

Status: draft

## `FilesToIgnore[].FileName`

Status: draft

Examples:
- `"FEN_*.json"`
- `"BPC_*.json"`
- `"MOD_*.json"`
