# Step Insert File Filestore (step_insert_file_filestore)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `Directory`

Status: draft

Examples:
- `"G:\\SFTP\\GloboCorp\\MIPS\\Files"`
- `"G:\\SFTP\\globocorp\\Time\\MMA_PROJECT"`
- `"G:\\SFTP\\globocorp\\Time\\Cat_C"`

## `FileName`

Status: draft

Examples:
- `"*.*"`

## `Table`

Status: draft

Examples:
- `"ltbl_Import_ACME_Mips_Files"`
- `"atbv_Import_TIME_DocumentsFiles"`

## `AutoCreateTableView`

Status: draft

Examples:
- `false`

## `FilesToIgnore`

Status: draft

## `FilesToIgnore[]`

Status: draft

## `FilesToIgnore[].FileName`

Status: draft

Examples:
- `"*.json"`
- `"Metadata_checkstatus_files_*.csv"`
- `"TIME2PIMS_DOCUMENT.xml"`

## `SplitChar`

Status: draft

Examples:
- `"_"`

## `MappingFields`

Status: draft

## `MappingFields[]`

Status: draft

## `MappingFields[].FileNamePartIndex`

Status: draft

Examples:
- `0`
- `1`
- `2`

## `MappingFields[].Field`

Status: draft

Examples:
- `"PROJECT_NO"`
- `"DOCUMENT_NO"`
- `"REVISION"`
