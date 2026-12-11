# API File Request (endpoint_api_file_request)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `AuthenticationHandlerConfig`

Status: draft

## `DataRootPath`

Status: draft

Examples:
- `"$.items[0].downloadUrl"`
- `"$.value[0].url"`
- `"$"`

## `FileHandlerConfig`

Status: draft

## `FileHandlerConfig<Direct URL File Handler>`

Status: draft

## `FileHandlerConfig<Direct URL File Handler>.FileDownloadMaxDegreeOfParallelism`

Status: draft

Examples:
- `1`

## `FileHandlerConfig<Direct URL File Handler>.FileNameColumnName`

Status: draft

Examples:
- `"FILE_NAME"`

## `FileHandlerConfig<Direct URL File Handler>.FilesToDownloadViewName`

Status: draft

Examples:
- `"lviw_Import_ACME_FilesToDownload"`

## `FileHandlerConfig<Direct URL File Handler>.FilterOnBatchRef`

Status: draft

Examples:
- `false`

## `FileHandlerConfig<Direct URL File Handler>.FilterOnGroupRef`

Status: draft

Examples:
- `false`

## `FileHandlerConfig<Direct URL File Handler>.FileDownloadURLColumnName`

Status: draft

Examples:
- `"URL"`

## `FileHandlerConfig<Direct URL File Handler>.FilesToDownloadViewColumnNames`

Status: draft

## `FileHandlerConfig<Direct URL File Handler>.ToDownloadViewFilestoreTableColumnMapping`

Status: draft

## `FileHandlerConfig<Direct URL File Handler>.Type`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>.FileDownloadMaxDegreeOfParallelism`

Status: draft

Examples:
- `5`
- `3`

## `FileHandlerConfig<Delegated URL File Handler>.FileNameColumnName`

Status: draft

Examples:
- `"Import_SanitizedFilename"`
- `"originalFilename"`

## `FileHandlerConfig<Delegated URL File Handler>.FilesToDownloadViewName`

Status: draft

Examples:
- `"lviw_Import_BMS_FilesToDownload"`
- `"lviw_Import_DTS_DCS_FilesToDownload"`

## `FileHandlerConfig<Delegated URL File Handler>.FilterOnBatchRef`

Status: draft

Examples:
- `false`
- `true`

## `FileHandlerConfig<Delegated URL File Handler>.FilterOnGroupRef`

Status: draft

Examples:
- `false`

## `FileHandlerConfig<Delegated URL File Handler>.LargeFileHandling`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>.LargeFileHandling.FileSizeColumnName`

Status: draft

Examples:
- `"fileSize"`

## `FileHandlerConfig<Delegated URL File Handler>.LargeFileHandling.LargeFileSizeThresholdBytes`

Status: draft

Examples:
- `99999999`

## `FileHandlerConfig<Delegated URL File Handler>.LargeFileHandling.TempFileFolderName`

Status: draft

Examples:
- `"dts_acme_uh_temp_files"`
- `"dts_atlantis_temp_files"`
- `"dts_munin_temp_files"`

## `FileHandlerConfig<Delegated URL File Handler>.FilesToDownloadViewColumnNames`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>.RequestBodyTemplate`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>.ToDownloadViewFilestoreTableColumnMapping`

Status: draft

## `FileHandlerConfig<Delegated URL File Handler>.Type`

Status: draft

## `MAX_QUERY_RETRIES`

Status: draft

Examples:
- `5`

## `MAX_QUERY_DELAY`

Status: draft

Examples:
- `5`

## `PagingHandlerConfig`

Status: draft

## `QUERY_TIMEOUT`

Status: draft

Examples:
- `3600`

## `QueryUri`

Status: draft

Examples:
- `"https://example.com/api/v1/projects/gc/files/downloadlink"`
- `"https://example.com/api/v2/files/AVA/docrevfiles/downloadurls"`
- `"https://example.com/api/v2/files/ATL/docrevfiles/downloadurls"`
