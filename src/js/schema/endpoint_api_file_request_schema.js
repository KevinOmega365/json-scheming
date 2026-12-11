///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'
import { basicAuthenticator, oauth2ClientCredentialsAuthenticator } from './auth/authenticator_types.js'
import { noPagingDefaultPagingHandler } from './paging/paging_handler_types.js'

///////////////////////////////////////////////////////// file handler types //

const directUrlFileHandler = strictObject()
    .id('#DirectUrlFileHandler')
    .title('Direct URL File Handler')

    .prop('FileDownloadMaxDegreeOfParallelism', S.integer())
    .prop('FileNameColumnName', S.string())
    .prop('FilesToDownloadViewName', S.string())
    .prop('FilterOnBatchRef', S.boolean())
    .prop('FilterOnGroupRef', S.boolean())
    .prop('FileDownloadURLColumnName', S.string())
    .prop('FilesToDownloadViewColumnNames',
        S.array()
            .items(S.string())
    )
    .prop('ToDownloadViewFilestoreTableColumnMapping',
        S.object()
            .title('Filestore Table Column Mapping')
            .additionalProperties(S.string()) // free string mapping
    )
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.FileHandlers.DirectUrlFileHandler')
            .default('Integrations.Interface.RestAPI.FileHandlers.DirectUrlFileHandler')
            .required()
    )

const delegatedUrlFileHandler = strictObject()
    .id('#DelegatedUrlFileHandler')
    .title('Delegated URL File Handler')

    .prop('FileDownloadMaxDegreeOfParallelism', S.integer())
    .prop('FileNameColumnName', S.string())
    .prop('FilesToDownloadViewName', S.string())
    .prop('FilterOnBatchRef', S.boolean())
    .prop('FilterOnGroupRef', S.boolean())
    .prop('LargeFileHandling', strictObject()
        .title('Large File Handling')
        .prop('FileSizeColumnName', S.string().required())
        .prop('LargeFileSizeThresholdBytes', S.integer().required())
        .prop('TempFileFolderName', S.string().required())
    )
    .prop('FilesToDownloadViewColumnNames',
        S.array()
            .items(S.string())
    )
    .prop('RequestBodyTemplate', S.object().title('Request Body Template').required())
    .prop('ToDownloadViewFilestoreTableColumnMapping',
        S.object()
            .title('Filestore Table Column Mapping')
            .additionalProperties(S.string()) // free string mapping
    )
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.FileHandlers.DelegatedUrlFileHandler')
            .default('Integrations.Interface.RestAPI.FileHandlers.DelegatedUrlFileHandler')
            .required()
    )

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'endpoint_api_file_request',
    kind: 'API / File request',
    field: 'EndpointConfig',
    title: 'API File Request',
    description: 'REST API File Downloader Config Schema',
    schema: strictObject()
        .prop(
            'AuthenticationHandlerConfig',
            S.oneOf([basicAuthenticator, oauth2ClientCredentialsAuthenticator])
        )

        .prop('DataRootPath', S.string().required())

        .prop(
            'FileHandlerConfig',
            S.oneOf([directUrlFileHandler, delegatedUrlFileHandler])
        )
        .prop('MAX_QUERY_RETRIES', S.integer())
        .prop('MAX_QUERY_DELAY', S.integer())

        .prop(
            'PagingHandlerConfig',
            S.oneOf([noPagingDefaultPagingHandler])
        )

        .prop('QUERY_TIMEOUT', S.integer())

        .prop('QueryUri', S.string().required()),
})
