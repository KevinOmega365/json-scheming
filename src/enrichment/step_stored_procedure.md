# Step Stored Procedure (step_stored_procedure)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

Pilot drafts, written from the property names and the values seen in the config instances, not from the
backend code. Lines starting "To confirm:" are questions for the reviewer; remove them when reviewing.

## `(root)`

Status: draft

A pipeline step that runs one stored procedure in the database, optionally with parameters.

## `Procedure`

Status: draft

Name of the stored procedure to run.

To confirm: is a schema prefix (`dbo.`) allowed or needed?

Examples:
- `"lstp_Import_CMS_ClassLibrary_Export_Tags"`
- `"lstp_Import_Stage_QualityMgmt_ITPs_Validate"`
- `"lstp_Import_DTS_DCS_AlignDataModel"`

## `Parameters`

Status: draft

The parameters passed to the stored procedure. Leave it out when the procedure takes none.

## `Parameters[]`

Status: draft

One parameter passed to the stored procedure.

## `Parameters[].ParameterName`

Status: draft

Name of the procedure parameter, without the leading `@`.

To confirm: is it matched by name, or does the order of `Parameters` matter?

Examples:
- `"Domain"`
- `"OnlyExportApplicableAttributes"`
- `"ClearLog"`

## `Parameters[].ParameterValue`

Status: draft

Value of the parameter, always written as a string; `ParameterType` says what it is converted to.

Examples:
- `"099"`
- `"0"`
- `"1"`

## `Parameters[].ParameterType`

Status: draft

The type the value is converted to before the call, e.g. `string` or `int`.

To confirm: which types are supported?

Examples:
- `"string"`
- `"int"`

## `Timeout`

Status: draft

How long the procedure may run before it is cancelled.

To confirm: the unit (seconds, as the .NET command timeout?) and the default when left out.

Examples:
- `6000`
- `1000`
- `1200`

## `UseTransaction`

Status: draft

Whether the procedure runs inside a transaction, rolled back if it fails.

To confirm: the default when left out.

Examples:
- `true`
- `false`
