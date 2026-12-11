# API REST Request (endpoint_api_rest_request)

Enrichment document: see "Enrichment" in the readme and docs/adr/0002.

## `(root)`

Status: draft

## `AuthenticationHandlerConfig`

Status: draft

## `DataRootPath`

Status: draft

Examples:
- `"$.value"`
- `"$.d.results"`
- `"$.result.attributes"`

## `DUMP_RESPONSE`

Status: draft

Examples:
- `false`

## `HTTPRequestMethod`

Status: draft

Examples:
- `"GET"`
- `"POST"`

## `HTTPReequestMethod`

Status: draft

Examples:
- `"GET"`

## `MAX_QUERY_DELAY`

Status: draft

Examples:
- `5`

## `MAX_QUERY_RETRIES`

Status: draft

Examples:
- `5`

## `MAX_RETRY_DELAY`

Status: draft

Examples:
- `5`

## `PagingHandlerConfig`

Status: draft

## `QUERY_TIMEOUT`

Status: draft

Examples:
- `3600`
- `36000`

## `QueryHeaderAttributes`

Status: draft

## `QueryUri`

Status: draft

Examples:
- `"https://example.com/sap-purchase-order-header/v1/purchase-order-headers?$skip=…&$top=…"`
- `"https://example.com/integrations/APIHealthChecks"`
- `"https://example.com/v1.0/users?$top=…&$select=…"`

## `QueryUriModifierProc`

Status: draft

Examples:
- `"lstp_Import_DTS_TagDocX_ModifyQueryUri"`
- `"lstp_import_MMDQ_ModifyQueryUri"`

## `RegexErrorPattern`

Status: draft

Examples:
- `"([2][0-9][0-9])|(400)"`

## `RemoteMode`

Status: draft

Examples:
- `"ODATA"`
- `"REST"`
- `"GRAPHQL"`

## `StoreMode`

Status: draft

Examples:
- `"TABULAR"`
- `"RAW_JSON"`

## `SECRET_EXPIRATION`

Status: draft

## `xStoreMode`

Status: draft

Examples:
- `"TABULAR"`

## `xxAuthenticationHandlerConfig`

Status: draft

## `xxPagingHandlerConfig`

Status: draft

## `xxQueryUri`

Status: draft

Examples:
- `"https://example.com/api/v2/objects/OLY/tagdocumentrelations?format=…&includenulls=…&$skip=…&$top=…"`
- `"https://example.com/functional-location/v1/ZEAM_C_M_FLOC?$top=…&$skip=…&$filter=… eq '$PLANTCODE$'"`
- `"https://example.com/api/v2/objects/ATL/tagdocumentrelations?format=…&includenulls=…&$skip=…&$top=…"`

## `xyzaa`

Status: draft

Examples:
- `"12345"`
